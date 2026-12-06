# Kodanda Rama: Rann-Bhoomi

**A pixel-art arena survival roguelite set in the Ramayana.** Take up the Kodanda bow as Shri Ram, hold the line against waves of rakshasas, and fight your way through ten waves from the Dandaka forest to the gates of Lanka and the final battle with Ravana.

## Features

- **Arena survival combat:** weapons fire automatically while you move, dodge and position. Survive each timed wave to reach the next.
- **10 waves** across the epic's journey, from *Dandakaranya Outskirts* and *Panchavati Ambush* to *Gates of Golden Lanka* and the *Dashanana Ravana Showdown*.
- **Three boss fights:** General Khara & Dushana (wave 4), Kumbhakarna (wave 7) and Ravana (wave 10).
- **Four heroes**, each with their own starting weapons and stat bonuses:
  - *Kodanda-Dhari Ram*: balanced master archer
  - *Siddha-Astra Rishi-Vira*: elemental Astra specialist
  - *Rakshasa-Mardana Vira*: heavy-armor melee fighter
  - *Maryada Purushottama*: luck, dodge and regeneration
- **Nine divine weapons:** Kodanda Bow, Agneyastra, Varunastra, Vayuvyastra, Nagapasha, Nandaka Khadga, Indrastra Vajra, Surya-Chakra and Brahmastra, each with its own attack pattern.
- **Weapon tiers:** upgrade weapons from Prathama (I) to Divya-Siddha (IV).
- **Class synergies:** equipping several weapons of one class unlocks escalating bonuses.
  - *Dhanurvidya* (archery)
  - *Deva-Astra* (celestial invocations)
  - *Gupt-Shastra* (divine blades and chakras)
- **Boons on level-up:** pick one of three blessings from deities and sages such as Surya, Vayu, Agni, Hanuman, Sita and Shiva.
- **Yajna Shop between waves:** buy weapons and relics with gold, and reroll the offers.
- **Relics:** Hanuman's Vayu-Anklet, Sanjeevani Herb, Lakshmana Rekha Ring, Garuda's Golden Plume, Vijaya Shankha and more.
- **Varied enemies:** swarmers, chargers, archers, brutes, illusionists and sorcerers, each with a distinct role.
- **Special moves:** dash and the Ram Baan charge attack.
- **Codex:** an in-game reference for weapons, relics and lore.
- **Procedural audio and a fully pixel-art presentation** drawn on HTML5 Canvas.

## Controls

| Input | Action |
| --- | --- |
| `W` `A` `S` `D` / Arrow keys | Move |
| Mouse / touch | Move toward the pointer |
| `Space` / `Shift` | Dash |
| `Q` / `E` | Ram Baan |

## Tech stack

- [React](https://react.dev/) 19 and TypeScript
- [Vite](https://vite.dev/) 7 (single-file build with `vite-plugin-singlefile`)
- [Tailwind CSS](https://tailwindcss.com/) 4
- HTML5 Canvas game engine with generated pixel sprites
- Web Audio API
- [Lucide](https://lucide.dev/) icons

## Project structure

```
src/
├── App.tsx               # Game state and screen flow
├── components/           # Arena canvas, HUD, weapon dock, shop, level-up, codex, title and end screens
├── data/
│   ├── gameData.ts       # Weapons, heroes, relics, enemies, bosses, wave configs, synergies
│   └── boonData.ts       # Level-up boon pool
├── engine/pixelSprites.ts
└── audio/soundEngine.ts
```

## Disclaimer

This is a fan-made, non-commercial tribute inspired by the Ramayana. It is not affiliated with any publisher or studio.
