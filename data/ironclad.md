# Slay the Spire 2 — Ironclad Ascension 10 Strategy Summary (16,000 Blind Games)

Source: **BotTheSpire 100K Meta Explorer** (`https://botthespire.com/#IRONCLAD/cards`) · Model: `YuuLuo/spirenet v2.1 (MIT) · IRONCLAD-S49`

## Headline Metrics
- **A10 Win Rate**: **87.48%** (`13,996/16,000`, 95% CI `87.0–88.0%`)
- **Winning Deck Size**: Median **30.0** cards (IQR `28.0–33.0`, mean `30.53`) vs. Losses median `25.0`
- **Skip Rate by Act**: Overall `45.5%` (Act 1 `30.7%` → Act 2 `55.3%` → Act 3 `51.5%`)
- **Campfire Mix**: Smith `69.5%` · Rest `26.5%`
- **Macro Pace**: `7.81` Elites/win · `1.48` Removals/win · Mean Floor `47.34`

## Top 25 Highest-Picked Cards (`offered ≥ 200`)
| Card | Rarity | Type | Pick Rate | Picked / Offered | In Win Decks | Win Lift |
|---|---|---|---:|---:|---:|---:|
| **Fisticuffs** | Uncommon | Attack | **94.5%** | 328/347 | 12.7% | +0.2pp |
| **Shockwave** | Uncommon | Skill | **89.8%** | 325/362 | 12.8% | +4.3pp |
| **Stone Armor** | Uncommon | Power | **86.4%** | 8,952/10,360 | 54.9% | +3.2pp |
| **Crimson Mantle** | Rare | Power | **86.3%** | 4,497/5,209 | 29.0% | -2.1pp |
| **Uppercut** | Uncommon | Attack | **76.2%** | 7,693/10,099 | 52.0% | +1.7pp |
| **Prowess** | Uncommon | Power | **75.0%** | 267/356 | 9.1% | -3.8pp |
| **Aggression** | Rare | Power | **74.4%** | 3,986/5,359 | 26.3% | -0.6pp |
| **Battle Trance** | Uncommon | Skill | **72.6%** | 7,423/10,224 | 52.5% | -4.6pp |
| **Offering** | Rare | Skill | **71.3%** | 3,684/5,169 | 23.8% | -1.7pp |
| **Leading Strike** | Common | Attack | **69.5%** | 194/279 | 1.3% | -1.5pp |
| **Dark Shackles** | Uncommon | Skill | **68.3%** | 254/372 | 10.2% | +0.3pp |
| **Flash of Steel** | Uncommon | Attack | **68.2%** | 258/378 | 9.4% | -1.7pp |
| **Unmovable** | Rare | Power | **67.1%** | 3,544/5,280 | 25.1% | -1.5pp |
| **Colossus** | Uncommon | Skill | **66.6%** | 6,525/9,794 | 39.8% | +0.3pp |
| **Demon Form** | Rare | Power | **65.6%** | 3,563/5,434 | 24.2% | +0.1pp |
| **Sucker Punch** | Common | Attack | **65.3%** | 171/262 | 1.1% | +0.8pp |
| **Beam Cell** | Common | Attack | **64.2%** | 138/215 | 0.9% | -2.0pp |
| **Backflip** | Common | Skill | **63.9%** | 188/294 | 1.2% | -1.1pp |
| **Stoke** | Rare | Skill | **63.7%** | 3,324/5,219 | 22.4% | -1.5pp |
| **Discovery** | Uncommon | Skill | **62.7%** | 210/335 | 9.1% | +0.3pp |
| **Finesse** | Uncommon | Skill | **61.7%** | 232/376 | 8.8% | -1.4pp |
| **Thrumming Hatchet** | Uncommon | Attack | **60.2%** | 207/344 | 4.8% | +3.0pp |
| **Blade Dance** | Common | Skill | **57.7%** | 157/272 | 1.0% | +0.2pp |
| **Charge Battery** | Common | Skill | **56.9%** | 115/202 | 0.8% | +4.8pp |
| **Dramatic Entrance** | Uncommon | Attack | **55.7%** | 190/341 | 5.0% | -4.3pp |

## Bottom 25 Most-Skipped / Trap Cards (`offered ≥ 200`)
| Card | Rarity | Type | Pick Rate | Picked / Offered | In Win Decks |
|---|---|---|---:|---:|---:|
| Deadly Poison | Common | Skill | 0.0% | 0/347 | 0.0% |
| Impatience | Uncommon | Skill | 0.0% | 0/346 | 0.4% |
| Anticipate | Common | Skill | 0.0% | 0/334 | 0.0% |
| Snakebite | Common | Skill | 0.0% | 0/327 | 0.0% |
| Untouchable | Common | Skill | 0.0% | 0/309 | 0.0% |
| Shadow Step | Rare | Skill | 0.0% | 0/308 | 0.0% |
| Grand Finale | Rare | Attack | 0.0% | 0/295 | 0.0% |
| Knife Trap | Rare | Skill | 0.0% | 0/294 | 0.0% |
| Burst | Rare | Skill | 0.0% | 0/293 | 0.0% |
| Outbreak | Rare | Skill | 0.0% | 0/292 | 0.0% |
| Storm of Steel | Rare | Skill | 0.0% | 0/291 | 0.0% |
| Abrasive | Rare | Power | 0.0% | 0/278 | 0.0% |
| Nightmare | Rare | Skill | 0.0% | 0/272 | 0.0% |
| Tracking | Rare | Power | 0.0% | 0/268 | 0.0% |
| Bullet Time | Rare | Skill | 0.0% | 0/266 | 0.0% |
| Murder | Rare | Attack | 0.0% | 0/261 | 0.0% |
| Compile Driver | Common | Attack | 0.0% | 0/246 | 0.0% |
| Barrage | Common | Attack | 0.0% | 0/243 | 0.0% |
| Focused Strike | Common | Attack | 0.0% | 0/236 | 0.0% |
| Corrosive Wave | Rare | Skill | 0.0% | 0/234 | 0.0% |
| Master Planner | Rare | Power | 0.0% | 0/232 | 0.0% |
| Mirage | Uncommon | Skill | 0.0% | 0/227 | 0.0% |
| Skewer | Uncommon | Attack | 0.0% | 0/224 | 0.0% |
| Tactician | Uncommon | Skill | 0.0% | 0/223 | 0.0% |
| Guiding Star | Common | Attack | 0.0% | 0/220 | 0.0% |

## Top 15 Highest Win-Rate Lift Cards (`picked ≥ 100`)
| Card | Pick Rate | WR Picked | WR Not Picked | Win Lift |
|---|---:|---:|---:|---:|
| **Howl from Beyond** | 1.9% | 96.2% | 90.6% | **+5.6pp** |
| **Rupture** | 5.8% | 95.3% | 90.0% | **+5.4pp** |
| **Forgotten Ritual** | 2.1% | 95.6% | 90.3% | **+5.3pp** |
| **Panic Button** | 49.9% | 92.5% | 87.2% | **+5.3pp** |
| **Charge Battery** | 56.9% | 92.2% | 87.4% | **+4.8pp** |
| **Drum of Battle** | 2.9% | 94.7% | 89.9% | **+4.8pp** |
| **Blood Wall** | 3.6% | 94.7% | 90.0% | **+4.7pp** |
| **Second Wind** | 12.7% | 94.6% | 89.9% | **+4.7pp** |
| **Shockwave** | 89.8% | 90.8% | 86.5% | **+4.3pp** |
| **True Grit** | 4.8% | 93.8% | 89.8% | **+4.0pp** |
| **Sword Boomerang** | 7.2% | 93.8% | 90.0% | **+3.8pp** |
| **Body Slam** | 8.9% | 93.1% | 89.8% | **+3.4pp** |
| **Stone Armor** | 86.4% | 92.7% | 89.5% | **+3.2pp** |
| **Feel No Pain** | 29.8% | 92.5% | 89.5% | **+3.1pp** |
| **Thrumming Hatchet** | 60.2% | 91.3% | 88.3% | **+3.0pp** |

## Top 15 Permanent Card Removals
| Card | Total Removed | Share of Removals | Act 1 / 2 / 3 |
|---|---:|---:|---:|
| **Strike** | 14,802 | 65.45% | 2,835 / 7,225 / 4,742 |
| **Clumsy** | 3,218 | 14.23% | 292 / 1,487 / 1,439 |
| **Injury** | 1,065 | 4.71% | 298 / 566 / 201 |
| **Defend** | 826 | 3.65% | 70 / 355 / 401 |
| **Doubt** | 769 | 3.4% | 0 / 180 / 589 |
| **Shame** | 365 | 1.61% | 0 / 72 / 293 |
| **Regret** | 249 | 1.1% | 0 / 82 / 167 |
| **Decay** | 138 | 0.61% | 0 / 71 / 67 |
| **Writhe** | 133 | 0.59% | 0 / 69 / 64 |
| **Normality** | 132 | 0.58% | 0 / 71 / 61 |
| **Debt** | 126 | 0.56% | 0 / 68 / 58 |
| **Dual Wield** | 85 | 0.38% | 40 / 39 / 6 |
| **Entrench** | 85 | 0.38% | 26 / 46 / 13 |
| **Perfected Strike** | 61 | 0.27% | 0 / 23 / 38 |
| **The Gambit** | 58 | 0.26% | 0 / 0 / 58 |

## Top 15 Smith Upgrade Priorities (`eligible ≥ 100`)
| Card | Upgrade Priority | Chosen / Eligible |
|---|---:|---:|
| **Apotheosis** | **100.0%** | 621/621 |
| **Stoke** | **96.5%** | 3,233/3,352 |
| **Crimson Mantle** | **95.5%** | 4,201/4,399 |
| **Cascade** | **94.8%** | 2,446/2,581 |
| **Eternal Armor** | **82.3%** | 1,278/1,552 |
| **Prowess** | **81.2%** | 1,283/1,579 |
| **Relax** | **80.5%** | 848/1,053 |
| **Pyre** | **79.8%** | 2,768/3,471 |
| **Stone Armor** | **77.5%** | 10,172/13,128 |
| **Afterimage** | **69.1%** | 94/136 |
| **Havoc** | **68.8%** | 5,633/8,187 |
| **Mind Blast** | **68.1%** | 275/404 |
| **Jackpot** | **67.9%** | 385/567 |
| **Unmovable** | **64.0%** | 2,991/4,670 |
| **Cruelty** | **57.6%** | 1,553/2,697 |

## Top 15 Ancient / Boss Relics
| Relic | Pick Rate | Picked / Offered |
|---|---:|---:|
| **Stone Humidifier** | 100.0% | 1,032/1,032 |
| **Prismatic Gem** | 100.0% | 516/516 |
| **Toasty Mittens** | 99.8% | 1,515/1,518 |
| **Pael's Blood** | 98.6% | 1,500/1,522 |
| **Small Capsule** | 96.8% | 930/961 |
| **Lava Rock** | 96.6% | 897/929 |
| **Large Capsule** | 93.0% | 1,522/1,636 |
| **Glitter** | 90.8% | 1,208/1,331 |
| **Sai** | 89.8% | 1,232/1,372 |
| **Alchemical Coffer** | 88.3% | 1,045/1,184 |
| **Crossbow** | 85.6% | 1,226/1,432 |
| **Pael's Legion** | 84.8% | 1,225/1,445 |
| **Music Box** | 84.2% | 992/1,178 |
| **Snecko Eye** | 83.8% | 574/685 |
| **Nutritious Oyster** | 82.3% | 871/1,058 |

## Act Boss Matchups
| Act | Boss | Faced | Win Rate | Deaths |
|---|---|---:|---:|---:|
| Act 1 | The Kin | 2,725 | 87.7% | 0 |
| Act 1 | Ceremonial Beast | 2,700 | 88.6% | 0 |
| Act 1 | Soul Fysh | 2,668 | 88.2% | 0 |
| Act 1 | Vantom | 2,659 | 85.9% | 0 |
| Act 1 | Waterfall Giant | 2,630 | 86.5% | 0 |
| Act 1 | Lagavulin Matriarch | 2,618 | 88.0% | 0 |
| Act 2 | The Insatiable | 5,242 | 91.2% | 0 |
| Act 2 | Kaiser Crab | 5,159 | 89.5% | 0 |
| Act 2 | Knowledge Demon | 5,069 | 90.7% | 0 |
| Act 3 | Test Subject | 5,125 | 93.3% | 0 |
| Act 3 | Queen | 5,036 | 92.9% | 0 |
| Act 3 | Aeonglass | 4,888 | 92.8% | 0 |

---
Interactive Explorer: https://botthespire.com/#IRONCLAD/cards · Steam Workshop `#3864044787` · GitHub `andrew-erlanger/BotTheSpire`
