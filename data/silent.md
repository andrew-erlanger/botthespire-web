# Slay the Spire 2 — Silent Ascension 10 Strategy Summary (16,000 Blind Games)

Source: **BotTheSpire 100K Meta Explorer** (`https://botthespire.com/#SILENT/cards`) · Model: `YuuLuo/spirenet v2.1 (MIT) · SILENT-S35v3`

## Headline Metrics
- **A10 Win Rate**: **89.92%** (`14,387/16,000`, 95% CI `89.4–90.4%`)
- **Winning Deck Size**: Median **33.0** cards (IQR `31.0–36.0`, mean `33.38`) vs. Losses median `27.0`
- **Skip Rate by Act**: Overall `36.1%` (Act 1 `32.2%` → Act 2 `44.4%` → Act 3 `29.8%`)
- **Campfire Mix**: Smith `69.9%` · Rest `26.8%`
- **Macro Pace**: `7.05` Elites/win · `1.99` Removals/win · Mean Floor `47.57`

## Top 25 Highest-Picked Cards (`offered ≥ 200`)
| Card | Rarity | Type | Pick Rate | Picked / Offered | In Win Decks | Win Lift |
|---|---|---|---:|---:|---:|---:|
| **Footwork** | Uncommon | Power | **89.8%** | 9,364/10,426 | 73.1% | -1.8pp |
| **Afterimage** | Rare | Power | **89.1%** | 4,442/4,986 | 27.9% | -2.9pp |
| **Noxious Fumes** | Uncommon | Power | **85.4%** | 8,810/10,315 | 70.5% | +0.5pp |
| **Calculated Gamble** | Uncommon | Skill | **84.2%** | 7,754/9,209 | 50.0% | -1.6pp |
| **Adrenaline** | Rare | Skill | **81.4%** | 3,977/4,885 | 24.9% | -0.4pp |
| **Tools of the Trade** | Rare | Power | **80.4%** | 4,063/5,053 | 25.9% | -0.9pp |
| **Well-Laid Plans** | Rare | Power | **79.9%** | 4,257/5,327 | 30.0% | -1.8pp |
| **Backflip** | Common | Skill | **73.8%** | 19,750/26,769 | 85.0% | -1.9pp |
| **Abrasive** | Rare | Power | **71.2%** | 3,655/5,131 | 23.3% | -1.2pp |
| **Escape Plan** | Uncommon | Skill | **70.0%** | 6,499/9,285 | 40.2% | -2.2pp |
| **Leg Sweep** | Uncommon | Skill | **68.5%** | 6,675/9,748 | 44.4% | +0.2pp |
| **Malaise** | Rare | Skill | **65.7%** | 3,232/4,920 | 20.8% | -2.5pp |
| **Bubble Bubble** | Uncommon | Skill | **59.0%** | 5,774/9,784 | 40.7% | +0.6pp |
| **Assassinate** | Rare | Attack | **57.6%** | 2,885/5,010 | 18.6% | -0.6pp |
| **Blur** | Uncommon | Skill | **57.1%** | 5,541/9,698 | 34.1% | -0.7pp |
| **Hologram** | Common | Skill | **54.5%** | 122/224 | 0.7% | -5.4pp |
| **Accelerant** | Uncommon | Power | **52.0%** | 6,002/11,547 | 69.0% | +0.8pp |
| **Prepared** | Common | Skill | **47.9%** | 13,311/27,774 | 68.8% | +3.0pp |
| **Expertise** | Uncommon | Skill | **47.6%** | 4,799/10,077 | 32.2% | -2.1pp |
| **Deflect** | Common | Skill | **47.3%** | 13,205/27,907 | 68.7% | +0.7pp |
| **Snakebite** | Common | Skill | **46.9%** | 13,796/29,434 | 77.8% | +0.5pp |
| **Haze** | Uncommon | Skill | **42.4%** | 4,542/10,708 | 31.9% | +2.5pp |
| **Dodge and Roll** | Common | Skill | **39.6%** | 11,434/28,836 | 62.2% | +1.1pp |
| **Bouncing Flask** | Uncommon | Skill | **39.6%** | 4,220/10,666 | 28.4% | +0.8pp |
| **Mirage** | Uncommon | Skill | **37.8%** | 3,904/10,343 | 25.8% | -0.6pp |

## Bottom 25 Most-Skipped / Trap Cards (`offered ≥ 200`)
| Card | Rarity | Type | Pick Rate | Picked / Offered | In Win Decks |
|---|---|---|---:|---:|---:|
| Shadow Step | Rare | Skill | 0.0% | 0/6,380 | 0.4% |
| Nightmare | Rare | Skill | 0.0% | 0/6,326 | 0.4% |
| Grand Finale | Rare | Attack | 0.0% | 0/6,325 | 0.4% |
| Bullet Time | Rare | Skill | 0.0% | 0/6,316 | 0.4% |
| Knife Trap | Rare | Skill | 0.0% | 0/6,176 | 0.5% |
| Corrosive Wave | Rare | Skill | 0.0% | 0/6,165 | 0.5% |
| Focused Strike | Common | Attack | 0.0% | 0/308 | 0.0% |
| Hotfix | Common | Skill | 0.0% | 0/308 | 0.0% |
| Gunk Up | Common | Attack | 0.0% | 0/284 | 0.0% |
| Compile Driver | Common | Attack | 0.0% | 0/269 | 0.0% |
| Claw | Common | Attack | 0.0% | 0/261 | 0.0% |
| Storm | Uncommon | Power | 0.0% | 0/247 | 0.0% |
| Loop | Uncommon | Power | 0.0% | 0/239 | 0.0% |
| Synthesis | Uncommon | Attack | 0.0% | 0/238 | 0.0% |
| Barrage | Common | Attack | 0.0% | 0/235 | 0.0% |
| Feral | Uncommon | Power | 0.0% | 0/234 | 0.0% |
| Chaos | Uncommon | Skill | 0.0% | 0/221 | 0.0% |
| Capacitor | Uncommon | Power | 0.0% | 0/213 | 0.0% |
| Synchronize | Uncommon | Skill | 0.0% | 0/213 | 0.0% |
| Iteration | Uncommon | Power | 0.0% | 0/204 | 0.0% |
| Cinder | Common | Attack | 0.0% | 0/203 | 0.0% |
| Finisher | Uncommon | Attack | 0.0% | 2/12,566 | 0.8% |
| Master Planner | Rare | Power | 0.0% | 2/6,407 | 0.8% |
| Tracking | Rare | Power | 0.1% | 4/6,437 | 0.8% |
| Phantom Blades | Uncommon | Power | 0.1% | 10/13,696 | 2.2% |

## Top 15 Highest Win-Rate Lift Cards (`picked ≥ 100`)
| Card | Pick Rate | WR Picked | WR Not Picked | Win Lift |
|---|---:|---:|---:|---:|
| **Reflex** | 2.9% | 97.5% | 92.0% | **+5.5pp** |
| **Ricochet** | 3.4% | 96.8% | 91.8% | **+4.9pp** |
| **Sucker Punch** | 8.6% | 95.0% | 91.2% | **+3.8pp** |
| **Flechettes** | 2.9% | 94.9% | 91.9% | **+3.0pp** |
| **Prepared** | 47.9% | 93.8% | 90.8% | **+3.0pp** |
| **Hand Trick** | 6.6% | 94.9% | 92.0% | **+2.9pp** |
| **Anticipate** | 4.0% | 94.5% | 91.7% | **+2.9pp** |
| **Pinpoint** | 2.8% | 94.7% | 91.8% | **+2.8pp** |
| **Haze** | 42.4% | 94.5% | 92.0% | **+2.5pp** |
| **Piercing Wail** | 22.4% | 93.6% | 91.8% | **+1.9pp** |
| **Untouchable** | 9.3% | 93.3% | 91.8% | **+1.6pp** |
| **Sidestep** | 16.5% | 94.0% | 92.7% | **+1.3pp** |
| **Dodge and Roll** | 39.6% | 93.0% | 91.9% | **+1.1pp** |
| **Tactician** | 2.3% | 92.9% | 91.9% | **+1.0pp** |
| **Bouncing Flask** | 39.6% | 93.3% | 92.4% | **+0.8pp** |

## Top 15 Permanent Card Removals
| Card | Total Removed | Share of Removals | Act 1 / 2 / 3 |
|---|---:|---:|---:|
| **Strike** | 26,618 | 86.44% | 7,464 / 11,018 / 8,136 |
| **Defend** | 1,611 | 5.23% | 0 / 670 / 941 |
| **Doubt** | 404 | 1.31% | 0 / 89 / 315 |
| **Injury** | 317 | 1.03% | 57 / 208 / 52 |
| **Shame** | 242 | 0.79% | 0 / 14 / 228 |
| **Clash** | 122 | 0.4% | 60 / 52 / 10 |
| **Dual Wield** | 83 | 0.27% | 44 / 33 / 6 |
| **Grand Finale** | 76 | 0.25% | 4 / 38 / 34 |
| **Bullet Time** | 75 | 0.24% | 9 / 38 / 28 |
| **Nightmare** | 69 | 0.22% | 5 / 36 / 28 |
| **Exterminate** | 68 | 0.22% | 0 / 11 / 57 |
| **Knife Trap** | 67 | 0.22% | 6 / 37 / 24 |
| **Shadow Step** | 66 | 0.21% | 10 / 31 / 25 |
| **Corrosive Wave** | 60 | 0.19% | 4 / 34 / 22 |
| **The Gambit** | 44 | 0.14% | 0 / 0 / 44 |

## Top 15 Smith Upgrade Priorities (`eligible ≥ 100`)
| Card | Upgrade Priority | Chosen / Eligible |
|---|---:|---:|
| **Apotheosis** | **100.0%** | 562/562 |
| **Eternal Armor** | **98.6%** | 551/559 |
| **Prowess** | **95.6%** | 1,077/1,127 |
| **Footwork** | **70.5%** | 13,933/19,764 |
| **Haze** | **70.0%** | 3,688/5,272 |
| **Neutralize** | **69.9%** | 15,268/21,844 |
| **Malaise** | **63.8%** | 2,626/4,117 |
| **Shadowmeld** | **59.6%** | 1,499/2,514 |
| **Accelerant** | **53.0%** | 9,014/17,014 |
| **Fasten** | **49.5%** | 669/1,352 |
| **Mayhem** | **45.2%** | 616/1,363 |
| **Prepared** | **44.5%** | 9,160/20,577 |
| **Serpent Form** | **38.0%** | 1,002/2,636 |
| **Afterimage** | **36.7%** | 2,793/7,613 |
| **Noxious Fumes** | **35.2%** | 9,121/25,940 |

## Top 15 Ancient / Boss Relics
| Relic | Pick Rate | Picked / Offered |
|---|---:|---:|
| **Winged Boots** | 100.0% | 2,015/2,015 |
| **Pael's Legion** | 100.0% | 1,515/1,515 |
| **Seal of Gold** | 100.0% | 1,093/1,093 |
| **Toy Box** | 99.9% | 1,158/1,159 |
| **Pumpkin Candle** | 99.9% | 1,118/1,119 |
| **Sai** | 99.8% | 1,392/1,395 |
| **Stone Humidifier** | 94.8% | 960/1,013 |
| **Jeweled Mask** | 94.5% | 1,137/1,203 |
| **Nutritious Oyster** | 92.0% | 983/1,069 |
| **Pael's Blood** | 91.7% | 1,421/1,549 |
| **Archaic Tooth** | 87.7% | 2,041/2,328 |
| **Music Box** | 87.1% | 1,053/1,209 |
| **Neow's Torment** | 85.0% | 1,842/2,168 |
| **Neow's Talisman** | 80.1% | 803/1,002 |
| **Runic Pyramid** | 79.4% | 546/688 |

## Act Boss Matchups
| Act | Boss | Faced | Win Rate | Deaths |
|---|---|---:|---:|---:|
| Act 1 | The Kin | 2,758 | 88.7% | 0 |
| Act 1 | Ceremonial Beast | 2,698 | 90.2% | 0 |
| Act 1 | Lagavulin Matriarch | 2,689 | 89.8% | 0 |
| Act 1 | Soul Fysh | 2,644 | 91.0% | 0 |
| Act 1 | Vantom | 2,635 | 89.0% | 0 |
| Act 1 | Waterfall Giant | 2,576 | 90.8% | 0 |
| Act 2 | Kaiser Crab | 5,264 | 92.4% | 0 |
| Act 2 | Knowledge Demon | 5,181 | 92.5% | 0 |
| Act 2 | The Insatiable | 5,103 | 92.7% | 0 |
| Act 3 | Aeonglass | 5,124 | 94.6% | 0 |
| Act 3 | Queen | 5,090 | 95.2% | 0 |
| Act 3 | Test Subject | 4,988 | 94.2% | 0 |

---
Interactive Explorer: https://botthespire.com/#SILENT/cards · Steam Workshop `#3864044787` · GitHub `andrew-erlanger/BotTheSpire`
