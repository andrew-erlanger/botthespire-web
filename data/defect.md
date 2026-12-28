# Slay the Spire 2 — Defect Ascension 10 Strategy Summary (16,000 Blind Games)

Source: **BotTheSpire 100K Meta Explorer** (`https://botthespire.com/#DEFECT/cards`) · Model: `YuuLuo/spirenet v2.1 (MIT) · DEFECT-S48`

## Headline Metrics
- **A10 Win Rate**: **90.83%** (`14,532/16,000`, 95% CI `90.4–91.3%`)
- **Winning Deck Size**: Median **36.0** cards (IQR `33.0–39.0`, mean `36.16`) vs. Losses median `30.0`
- **Skip Rate by Act**: Overall `27.3%` (Act 1 `18.4%` → Act 2 `33.1%` → Act 3 `31.2%`)
- **Campfire Mix**: Smith `58.8%` · Rest `37.8%`
- **Macro Pace**: `8.02` Elites/win · `1.71` Removals/win · Mean Floor `47.86`

## Top 25 Highest-Picked Cards (`offered ≥ 200`)
| Card | Rarity | Type | Pick Rate | Picked / Offered | In Win Decks | Win Lift |
|---|---|---|---:|---:|---:|---:|
| **Echo Form** | Rare | Power | **92.4%** | 4,989/5,399 | 31.3% | -1.6pp |
| **Defragment** | Rare | Power | **78.6%** | 4,294/5,464 | 26.5% | -0.2pp |
| **Glacier** | Uncommon | Skill | **76.5%** | 7,687/10,043 | 48.0% | -0.0pp |
| **FTL** | Uncommon | Attack | **74.9%** | 7,551/10,080 | 52.2% | -1.1pp |
| **Go for the Eyes** | Common | Attack | **73.3%** | 20,866/28,476 | 89.5% | -0.3pp |
| **Machine Learning** | Rare | Power | **73.1%** | 4,029/5,509 | 25.8% | -2.2pp |
| **Rocket Punch** | Uncommon | Attack | **72.4%** | 7,233/9,993 | 48.4% | +0.5pp |
| **Flak Cannon** | Rare | Attack | **71.0%** | 3,962/5,579 | 28.9% | -1.3pp |
| **All for One** | Rare | Attack | **71.0%** | 3,812/5,371 | 24.3% | -1.6pp |
| **Chill** | Uncommon | Skill | **68.6%** | 6,958/10,143 | 44.5% | -1.7pp |
| **Overclock** | Uncommon | Skill | **65.5%** | 6,525/9,954 | 41.4% | -0.5pp |
| **Hologram** | Common | Skill | **65.0%** | 18,208/28,031 | 83.1% | +0.2pp |
| **Modded** | Rare | Skill | **58.1%** | 3,091/5,324 | 20.4% | -1.4pp |
| **Coolant** | Rare | Power | **56.1%** | 3,107/5,540 | 19.9% | -2.3pp |
| **Ice Lance** | Rare | Attack | **55.4%** | 3,022/5,458 | 20.0% | -0.8pp |
| **Charge Battery** | Common | Skill | **54.4%** | 15,691/28,825 | 78.4% | -1.4pp |
| **Fight Through** | Uncommon | Skill | **53.3%** | 5,459/10,238 | 34.6% | +0.1pp |
| **Boot Sequence** | Uncommon | Skill | **52.7%** | 5,787/10,990 | 46.4% | -1.2pp |
| **Boost Away** | Common | Skill | **52.2%** | 14,978/28,698 | 74.9% | -0.5pp |
| **Bulk Up** | Uncommon | Power | **49.5%** | 5,977/12,080 | 53.0% | -1.4pp |
| **Buffer** | Rare | Power | **48.2%** | 2,604/5,406 | 17.2% | -0.1pp |
| **Coolheaded** | Common | Skill | **48.0%** | 14,002/29,189 | 70.3% | -0.8pp |
| **Supercritical** | Rare | Skill | **43.1%** | 2,300/5,339 | 15.7% | +0.1pp |
| **Skim** | Uncommon | Skill | **41.9%** | 4,368/10,415 | 27.6% | +0.5pp |
| **Cold Snap** | Common | Attack | **40.7%** | 12,471/30,647 | 66.1% | -0.2pp |

## Bottom 25 Most-Skipped / Trap Cards (`offered ≥ 200`)
| Card | Rarity | Type | Pick Rate | Picked / Offered | In Win Decks |
|---|---|---|---:|---:|---:|
| Voltaic | Rare | Skill | 0.0% | 0/6,353 | 1.3% |
| Multi-Cast | Rare | Skill | 0.0% | 0/6,310 | 1.1% |
| Primal Force | Rare | Skill | 0.0% | 0/242 | 0.0% |
| Breakthrough | Common | Attack | 0.0% | 0/239 | 0.0% |
| Sword Boomerang | Common | Attack | 0.0% | 0/224 | 0.0% |
| Setup Strike | Common | Attack | 0.0% | 0/211 | 0.0% |
| Fiend Fire | Rare | Attack | 0.0% | 0/205 | 0.0% |
| One-Two Punch | Rare | Skill | 0.0% | 0/203 | 0.0% |
| Armaments | Common | Skill | 0.0% | 0/202 | 0.0% |
| Synchronize | Uncommon | Skill | 0.0% | 3/12,833 | 1.5% |
| Chaos | Uncommon | Skill | 0.0% | 3/12,808 | 1.8% |
| Consuming Shadow | Rare | Power | 0.0% | 1/6,517 | 1.0% |
| Shatter | Rare | Attack | 0.0% | 2/6,365 | 1.3% |
| Hyperbeam | Rare | Attack | 0.1% | 5/6,309 | 1.0% |
| Darkness | Uncommon | Skill | 0.1% | 12/12,911 | 1.5% |
| Tempest | Uncommon | Skill | 0.1% | 17/13,179 | 1.9% |
| Hotfix | Common | Skill | 0.1% | 52/35,368 | 4.5% |
| Storm | Uncommon | Power | 0.2% | 32/13,793 | 2.6% |
| Dominate | Rare | Skill | 0.4% | 1/250 | 0.0% |
| Thunderclap | Common | Attack | 0.4% | 1/247 | 0.0% |
| Meteor Strike | Rare | Attack | 0.4% | 27/6,283 | 1.4% |
| Tear Asunder | Rare | Attack | 0.4% | 1/228 | 0.0% |
| Molten Fist | Common | Attack | 0.4% | 1/220 | 0.0% |
| Synthesis | Uncommon | Attack | 0.5% | 59/12,706 | 2.7% |
| Tremble | Common | Skill | 0.5% | 1/215 | 0.0% |

## Top 15 Highest Win-Rate Lift Cards (`picked ≥ 100`)
| Card | Pick Rate | WR Picked | WR Not Picked | Win Lift |
|---|---:|---:|---:|---:|
| **Scavenge** | 4.3% | 96.1% | 92.4% | **+3.8pp** |
| **Compact** | 15.6% | 95.2% | 92.2% | **+3.0pp** |
| **Claw** | 0.8% | 95.9% | 93.0% | **+2.9pp** |
| **Fusion** | 3.6% | 95.2% | 92.6% | **+2.7pp** |
| **Scrape** | 3.9% | 94.5% | 92.5% | **+1.9pp** |
| **Loop** | 15.3% | 94.8% | 92.9% | **+1.9pp** |
| **Uproar** | 14.7% | 94.0% | 92.3% | **+1.8pp** |
| **Gunk Up** | 5.6% | 94.6% | 92.9% | **+1.7pp** |
| **Capacitor** | 32.8% | 94.3% | 92.8% | **+1.6pp** |
| **Double Energy** | 6.8% | 94.1% | 92.8% | **+1.3pp** |
| **TURBO** | 19.4% | 93.7% | 92.8% | **+0.9pp** |
| **Focused Strike** | 3.4% | 93.8% | 92.9% | **+0.9pp** |
| **Signal Boost** | 1.7% | 93.8% | 92.9% | **+0.8pp** |
| **Subroutine** | 9.2% | 93.5% | 92.7% | **+0.8pp** |
| **Barrage** | 14.8% | 93.5% | 92.8% | **+0.8pp** |

## Top 15 Permanent Card Removals
| Card | Total Removed | Share of Removals | Act 1 / 2 / 3 |
|---|---:|---:|---:|
| **Strike** | 14,803 | 55.93% | 1,507 / 8,194 / 5,102 |
| **Dualcast** | 4,386 | 16.57% | 4,084 / 205 / 97 |
| **Clumsy** | 3,108 | 11.74% | 515 / 1,565 / 1,028 |
| **Zap** | 830 | 3.14% | 2 / 390 / 438 |
| **Doubt** | 657 | 2.48% | 0 / 166 / 491 |
| **Shame** | 444 | 1.68% | 0 / 84 / 360 |
| **Defend** | 373 | 1.41% | 3 / 179 / 191 |
| **Injury** | 332 | 1.25% | 42 / 207 / 83 |
| **Regret** | 144 | 0.54% | 0 / 86 / 58 |
| **Decay** | 141 | 0.53% | 0 / 75 / 66 |
| **Normality** | 120 | 0.45% | 0 / 74 / 46 |
| **Writhe** | 115 | 0.43% | 0 / 68 / 47 |
| **Debt** | 114 | 0.43% | 0 / 64 / 50 |
| **Dual Wield** | 114 | 0.43% | 48 / 55 / 11 |
| **Ultimate Strike** | 109 | 0.41% | 0 / 15 / 94 |

## Top 15 Smith Upgrade Priorities (`eligible ≥ 100`)
| Card | Upgrade Priority | Chosen / Eligible |
|---|---:|---:|
| **Apotheosis** | **100.0%** | 1,063/1,063 |
| **Defragment** | **96.7%** | 4,019/4,156 |
| **Bulk Up** | **94.8%** | 7,696/8,122 |
| **Prowess** | **88.7%** | 1,179/1,329 |
| **Jackpot** | **87.1%** | 1,199/1,377 |
| **Eternal Armor** | **85.1%** | 1,141/1,341 |
| **Juggernaut** | **81.8%** | 103/126 |
| **Buffer** | **78.3%** | 2,350/3,003 |
| **Coolant** | **70.2%** | 2,481/3,532 |
| **Machine Learning** | **67.5%** | 3,189/4,725 |
| **Demon Form** | **67.0%** | 69/103 |
| **Calamity** | **64.3%** | 1,086/1,688 |
| **Unmovable** | **63.4%** | 92/145 |
| **Aggression** | **60.0%** | 90/150 |
| **Hello World** | **58.9%** | 132/224 |

## Top 15 Ancient / Boss Relics
| Relic | Pick Rate | Picked / Offered |
|---|---:|---:|
| **Pael's Blood** | 100.0% | 1,542/1,542 |
| **Toasty Mittens** | 100.0% | 1,510/1,510 |
| **Stone Humidifier** | 100.0% | 1,028/1,028 |
| **Jewelry Box** | 99.9% | 1,474/1,476 |
| **Pael's Legion** | 99.7% | 1,512/1,517 |
| **Alchemical Coffer** | 99.5% | 1,129/1,135 |
| **Crossbow** | 96.9% | 1,393/1,437 |
| **Pandora's Box** | 96.8% | 698/721 |
| **Booming Conch** | 96.7% | 2,006/2,074 |
| **Music Box** | 93.6% | 1,123/1,200 |
| **Lord's Parasol** | 89.2% | 1,036/1,162 |
| **Lava Rock** | 88.4% | 889/1,006 |
| **Large Capsule** | 80.1% | 1,330/1,661 |
| **Nutritious Oyster** | 79.1% | 867/1,096 |
| **Signet Ring** | 74.2% | 1,087/1,465 |

## Act Boss Matchups
| Act | Boss | Faced | Win Rate | Deaths |
|---|---|---:|---:|---:|
| Act 1 | Vantom | 2,719 | 91.3% | 0 |
| Act 1 | Lagavulin Matriarch | 2,674 | 89.7% | 0 |
| Act 1 | The Kin | 2,673 | 91.4% | 0 |
| Act 1 | Ceremonial Beast | 2,668 | 92.3% | 0 |
| Act 1 | Waterfall Giant | 2,637 | 89.7% | 0 |
| Act 1 | Soul Fysh | 2,629 | 90.5% | 0 |
| Act 2 | Knowledge Demon | 5,239 | 92.4% | 0 |
| Act 2 | The Insatiable | 5,231 | 92.9% | 0 |
| Act 2 | Kaiser Crab | 5,168 | 93.4% | 0 |
| Act 3 | Aeonglass | 5,189 | 94.1% | 0 |
| Act 3 | Queen | 5,111 | 94.4% | 0 |
| Act 3 | Test Subject | 5,046 | 95.6% | 0 |

---
Interactive Explorer: https://botthespire.com/#DEFECT/cards · Steam Workshop `#3864044787` · GitHub `andrew-erlanger/BotTheSpire`
