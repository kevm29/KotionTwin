# Hordes en ligne, entre amis (Supabase)

Hordes se joue à plusieurs grâce au même projet Supabase que le classement en ligne (`data/online.json`,
voir `docs/CLASSEMENT-EN-LIGNE.md`). Une partie en ligne est un **journal d'actions numérotées** : chaque navigateur
rejoue le même journal avec le même moteur et obtient exactement la même ville. Le serveur ne fait que numéroter les
actions (celui qui a le plus petit numéro a le dernier objet de la banque) et donner l'heure de l'horloge commune.

## Mise en place (une fois)

Dans Supabase, **SQL Editor**, exécuter :

```sql
-- une ligne par partie : code d'invitation, créateur, réglages (graine, places, type de ville, vitesse)
create table public.hordes_parties (
  code text primary key check (code ~ '^[A-Z0-9]{4,8}$'),
  hote text not null check (char_length(hote) between 8 and 64),
  opts jsonb not null check (octet_length(opts::text) < 2000),
  created_at timestamptz not null default now()
);

-- le journal : une ligne par action (places, lancement, pause/vitesse, actions de jeu)
create table public.hordes_actions (
  code text not null references public.hordes_parties (code) on delete cascade,
  seq integer not null,
  joueur text not null check (char_length(joueur) between 8 and 64),
  nom text not null check (nom in ('join', 'quit', 'start', 'clock', 'act')),
  args jsonb not null default '[]'::jsonb,
  ms bigint not null,
  primary key (code, seq)
);

alter table public.hordes_parties enable row level security;
alter table public.hordes_actions enable row level security;
create policy "lecture publique" on public.hordes_parties for select to anon using (true);
create policy "création publique" on public.hordes_parties for insert to anon with check (true);
create policy "lecture publique" on public.hordes_actions for select to anon using (true);
-- pas d'écriture directe dans le journal : seulement par la fonction hordes_jouer (numérotation sans trou ni doublon)

create or replace function public.hordes_jouer(p_code text, p_joueur text, p_nom text, p_args jsonb default '[]'::jsonb)
returns json language plpgsql security definer set search_path = public as $$
declare n integer; t bigint;
begin
  perform 1 from hordes_parties where code = p_code for update; -- une action à la fois par partie
  if not found then raise exception 'partie inconnue'; end if;
  if octet_length(coalesce(p_args, '[]'::jsonb)::text) > 2000 then raise exception 'action trop longue'; end if;
  select coalesce(max(seq), 0) + 1 into n from hordes_actions where code = p_code;
  if n > 200000 then raise exception 'partie trop longue'; end if;
  t := floor(extract(epoch from clock_timestamp()) * 1000);
  insert into hordes_actions (code, seq, joueur, nom, args, ms) values (p_code, n, p_joueur, p_nom, coalesce(p_args, '[]'::jsonb), t);
  return json_build_object('seq', n, 'ms', t);
end $$;

create or replace function public.hordes_heure() returns bigint language sql volatile as $$
  select floor(extract(epoch from clock_timestamp()) * 1000)::bigint
$$;

revoke all on function public.hordes_jouer(text, text, text, jsonb) from public;
grant execute on function public.hordes_jouer(text, text, text, jsonb) to anon;
grant execute on function public.hordes_heure() to anon;
notify pgrst, 'reload schema';
```

Rien d'autre à faire : le jeu utilise l'URL et la clé publique déjà présentes dans `data/online.json`.

## Comment on joue

1. Sur l'écran d'accueil de Hordes, encadré **Jouer entre amis, en ligne** : choisir le nombre de joueurs (2 à 5),
   puis **Créer une partie et inviter**. Le type de ville, la vitesse du temps et le métier choisis sur la page s'appliquent.
2. Envoyer le lien (ou le code à 5 caractères) aux amis. Chacun prend une place avec son pseudo et choisit son métier.
3. Le créateur clique sur **Lancer la partie**. Les places restées libres sont tenues par des citoyens simulés.
4. Près de l'heure, le créateur a les boutons **⏸** (pause pour tout le monde), **×1**, **×2** et **×4**.
5. Minuit sonne à la même heure pour tous : l'attaque part sans attendre personne.
6. **Joueur absent** : une page de jeu ouverte envoie un signe de vie toutes les 30 secondes. Sans nouvelles d'un joueur
   pendant 2 minutes (page fermée, téléphone en veille), une IA joue son personnage avec les vraies règles : elle le ramène
   en ville, prend et boit sa ration, met ses PA dans les remparts ou les chantiers. Tout le monde le voit (🤖 IA).
   Quand le joueur revient, il reprend son personnage au lever du jour suivant.
7. **Entre joueurs** (onglet Joueurs) : donner un objet de son sac à un joueur au même endroit ; piller le coffre d'un
   joueur absent (dehors) ou mort, un vol par jour, une chance sur deux d'être repéré par tous (toujours avec une alarme),
   impossible chez une maison protégée ; porter plainte : banni quand la majorité des autres joueurs vivants a porté
   plainte, un banni n'a plus accès à la banque, au puits ni aux votes. Encadré **Discussion** pour s'écrire (même mort
   ou pendant une pause).
8. Revenir avec le même lien (ou rouvrir le code avec le même pseudo, sur un autre appareil) reprend son personnage.

## Essayer sans Supabase

`node src/hordes/serveur-test-multi.js` lance un petit serveur qui sert le site et imite ces tables en mémoire. Ouvrir
`http://localhost:8787/games/hordes/index.html?supabase=http://localhost:8787` dans plusieurs fenêtres de navigation
privée (une par joueur). `node src/hordes/test-multi.js` vérifie que le journal rejoué donne la même ville partout.

## Limites (étape 1)

- Pas de compte : un joueur est reconnu par un identifiant gardé dans son navigateur, ou par son pseudo.
  Entre amis, c'est suffisant ; un petit malin qui lit le journal pourrait jouer à la place d'un autre.
- Les élections (guide, chaman) et la pendaison restent celles du solo, avec les citoyens simulés.
- Chaque navigateur rejoue toute la partie à l'ouverture : quelques secondes au plus pour une longue partie.
- Les parties ne sont jamais effacées : pour faire le ménage, Table Editor › `hordes_parties` (le journal suit).
