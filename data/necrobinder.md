# Slay the Spire 2 — Necrobinder Ascension 10 Strategy Summary (16,000 Blind Games)

Source: **BotTheSpire 100K Meta Explorer** (`https://botthespire.com/#NECROBINDER/cards`) · Model: `YuuLuo/spirenet v2.1 (MIT) · NECROBINDER-S50`

## Headline Metrics
- **A10 Win Rate**: **82.00%** (`13,120/16,000`, 95% CI `81.4–82.6%`)
- **Winning Deck Size**: Median **32.0** cards (IQR `29.0–35.0`, mean `32.28`) vs. Losses median `25.0`
- **Skip Rate by Act**: Overall `40.3%` (Act 1 `25.7%` → Act 2 `47.3%` → Act 3 `49.3%`)
- **Campfire Mix**: Smith `64.8%` · Rest `30.7%`
- **Macro Pace**: `7.46` Elites/win · `1.78` Removals/win · Mean Floor `46.0`

## Top 25 Highest-Picked Cards (`offered ≥ 200`)
| Card | Rarity | Type | Pick Rate | Picked / Offered | In Win Decks | Win Lift |
|---|---|---|---:|---:|---:|---:|
| **Lethality** | Uncommon | Power | **88.7%** | 9,129/10,290 | 66.1% | -1.1pp |
| **Demesne** | Rare | Power | **87.6%** | 4,596/5,246 | 30.4% | -1.3pp |
| **Defy** | Common | Skill | **86.8%** | 23,251/26,793 | 92.1% | -3.4pp |
| **Putrefy** | Uncommon | Skill | **84.9%** | 8,083/9,518 | 55.5% | -3.0pp |
| **Dredge** | Uncommon | Skill | **77.5%** | 7,311/9,434 | 50.3% | +0.8pp |
| **Eradicate** | Rare | Attack | **73.4%** | 3,763/5,128 | 26.5% | -2.6pp |
| **Neurosurge** | Rare | Power | **73.2%** | 3,867/5,286 | 26.1% | -4.3pp |
| **Enfeebling Touch** | Uncommon | Skill | **72.3%** | 6,776/9,373 | 46.9% | -1.6pp |
| **Shrug It Off** | Common | Skill | **70.4%** | 145/206 | 1.0% | +4.6pp |
| **Banshee's Cry** | Rare | Attack | **70.0%** | 3,454/4,932 | 23.3% | -0.9pp |
| **Debilitate** | Uncommon | Attack | **63.2%** | 6,192/9,802 | 46.5% | -0.6pp |
| **Pull from Below** | Uncommon | Attack | **63.1%** | 6,305/9,989 | 46.9% | +3.2pp |
| **Fetch** | Uncommon | Attack | **62.8%** | 6,095/9,702 | 39.8% | -3.8pp |
| **Spirit of Ash** | Rare | Power | **62.2%** | 3,239/5,211 | 22.2% | +1.0pp |
| **Reanimate** | Rare | Skill | **61.3%** | 2,944/4,806 | 20.3% | -1.1pp |
| **Call of the Void** | Rare | Power | **59.3%** | 3,152/5,319 | 22.4% | -1.4pp |
| **Melancholy** | Uncommon | Skill | **58.9%** | 5,594/9,506 | 35.2% | -1.4pp |
| **Dirge** | Uncommon | Skill | **54.8%** | 5,542/10,108 | 37.2% | -2.0pp |
| **Sacrifice** | Rare | Skill | **51.3%** | 2,503/4,881 | 17.9% | -2.0pp |
| **Parse** | Uncommon | Skill | **51.1%** | 5,163/10,103 | 34.0% | -2.2pp |
| **Borrowed Time** | Uncommon | Skill | **47.8%** | 5,059/10,585 | 37.2% | -1.4pp |
| **Reaper Form** | Rare | Power | **46.3%** | 2,501/5,397 | 17.9% | +0.9pp |
| **Delay** | Uncommon | Skill | **45.2%** | 4,657/10,303 | 29.8% | -1.7pp |
| **Sentry Mode** | Rare | Power | **40.6%** | 2,248/5,540 | 15.9% | -2.5pp |
| **Pagestorm** | Uncommon | Power | **39.7%** | 4,592/11,578 | 40.5% | -0.2pp |

## Bottom 25 Most-Skipped / Trap Cards (`offered ≥ 200`)
| Card | Rarity | Type | Pick Rate | Picked / Offered | In Win Decks |
|---|---|---|---:|---:|---:|
| No Escape | Uncommon | Skill | 0.0% | 0/13,241 | 1.1% |
| Sic 'Em | Uncommon | Attack | 0.0% | 0/13,007 | 1.5% |
| Cleanse | Uncommon | Skill | 0.0% | 0/12,974 | 1.2% |
| Devour Life | Rare | Power | 0.0% | 0/6,287 | 0.8% |
| Seance | Rare | Skill | 0.0% | 0/6,102 | 1.0% |
| Eidolon | Rare | Skill | 0.0% | 0/6,095 | 0.9% |
| Transfigure | Rare | Skill | 0.0% | 0/6,049 | 0.7% |
| Time's Up | Rare | Attack | 0.0% | 0/5,898 | 0.6% |
| Setup Strike | Common | Attack | 0.0% | 0/251 | 0.0% |
| One-Two Punch | Rare | Skill | 0.0% | 0/250 | 0.0% |
| Molten Fist | Common | Attack | 0.0% | 0/239 | 0.0% |
| Perfected Strike | Common | Attack | 0.0% | 0/238 | 0.0% |
| Breakthrough | Common | Attack | 0.0% | 0/227 | 0.0% |
| Headbutt | Common | Attack | 0.0% | 0/222 | 0.0% |
| Hellraiser | Rare | Power | 0.0% | 0/222 | 0.0% |
| Twin Strike | Common | Attack | 0.0% | 0/222 | 0.0% |
| Stoke | Rare | Skill | 0.0% | 0/219 | 0.0% |
| Tear Asunder | Rare | Attack | 0.0% | 0/215 | 0.0% |
| Armaments | Common | Skill | 0.0% | 0/214 | 0.0% |
| Thrash | Rare | Attack | 0.0% | 0/201 | 0.0% |
| Brand | Rare | Skill | 0.0% | 0/200 | 0.0% |
| Feed | Rare | Attack | 0.0% | 0/200 | 0.0% |
| End of Days | Rare | Skill | 0.0% | 1/6,171 | 0.8% |
| Haunt | Uncommon | Power | 0.0% | 6/14,023 | 2.0% |
| Snap | Common | Attack | 0.1% | 17/36,092 | 2.0% |

## Top 15 Highest Win-Rate Lift Cards (`picked ≥ 100`)
| Card | Pick Rate | WR Picked | WR Not Picked | Win Lift |
|---|---:|---:|---:|---:|
| **Shrug It Off** | 70.4% | 93.1% | 88.5% | **+4.6pp** |
| **Bury** | 9.3% | 90.0% | 86.2% | **+3.8pp** |
| **Pull from Below** | 63.1% | 90.4% | 87.2% | **+3.2pp** |
| **Deathbringer** | 2.0% | 90.6% | 87.5% | **+3.1pp** |
| **Danse Macabre** | 20.6% | 89.8% | 87.1% | **+2.8pp** |
| **Spur** | 5.6% | 89.3% | 87.2% | **+2.1pp** |
| **Pull Aggro** | 12.7% | 88.7% | 86.6% | **+2.1pp** |
| **Sleight of Flesh** | 17.1% | 89.4% | 87.9% | **+1.5pp** |
| **Spirit of Ash** | 62.2% | 91.8% | 90.8% | **+1.0pp** |
| **Reaper Form** | 46.3% | 90.8% | 89.9% | **+0.9pp** |
| **Dredge** | 77.5% | 89.2% | 88.5% | **+0.8pp** |
| **Wisp** | 9.2% | 87.8% | 87.3% | **+0.5pp** |
| **Invoke** | 32.0% | 87.6% | 87.3% | **+0.3pp** |
| **High Five** | 32.4% | 87.7% | 87.7% | **-0.0pp** |
| **Pagestorm** | 39.7% | 88.5% | 88.7% | **-0.2pp** |

## Top 15 Permanent Card Removals
| Card | Total Removed | Share of Removals | Act 1 / 2 / 3 |
|---|---:|---:|---:|
| **Strike** | 18,483 | 69.81% | 6,177 / 7,321 / 4,985 |
| **Clumsy** | 2,891 | 10.92% | 0 / 1,490 / 1,401 |
| **Injury** | 1,376 | 5.2% | 436 / 716 / 224 |
| **Defend** | 1,213 | 4.58% | 0 / 460 / 753 |
| **Doubt** | 494 | 1.87% | 0 / 106 / 388 |
| **Shame** | 325 | 1.23% | 0 / 39 / 286 |
| **Unleash** | 139 | 0.53% | 0 / 22 / 117 |
| **Regret** | 106 | 0.4% | 0 / 76 / 30 |
| **Dual Wield** | 94 | 0.36% | 32 / 51 / 11 |
| **Decay** | 83 | 0.31% | 0 / 51 / 32 |
| **Entrench** | 83 | 0.31% | 28 / 41 / 14 |
| **Normality** | 80 | 0.3% | 0 / 47 / 33 |
| **Debt** | 78 | 0.29% | 0 / 48 / 30 |
| **Sow** | 71 | 0.27% | 0 / 19 / 52 |
| **Writhe** | 66 | 0.25% | 0 / 31 / 35 |

## Top 15 Smith Upgrade Priorities (`eligible ≥ 100`)
| Card | Upgrade Priority | Chosen / Eligible |
|---|---:|---:|
| **Apotheosis** | **99.9%** | 838/839 |
| **Prowess** | **90.3%** | 745/825 |
| **Eternal Armor** | **90.0%** | 910/1,011 |
| **Pull from Below** | **87.8%** | 6,296/7,167 |
| **Pyre** | **85.6%** | 89/104 |
| **Call of the Void** | **76.8%** | 2,647/3,449 |
| **Demesne** | **75.9%** | 3,681/4,851 |
| **Jackpot** | **70.7%** | 490/693 |
| **Thrumming Hatchet** | **62.3%** | 216/347 |
| **Eradicate** | **59.7%** | 2,730/4,571 |
| **Calamity** | **58.3%** | 151/259 |
| **Lethality** | **55.8%** | 9,983/17,878 |
| **Borrowed Time** | **52.8%** | 4,176/7,916 |
| **Mayhem** | **46.3%** | 473/1,022 |
| **Fasten** | **42.9%** | 183/427 |

## Top 15 Ancient / Boss Relics
| Relic | Pick Rate | Picked / Offered |
|---|---:|---:|
| **Stone Humidifier** | 100.0% | 1,049/1,049 |
| **Nutritious Oyster** | 96.9% | 1,021/1,054 |
| **Touch of Orobas** | 96.7% | 2,080/2,150 |
| **Sai** | 96.7% | 1,249/1,292 |
| **Lava Rock** | 95.0% | 921/970 |
| **Pael's Blood** | 93.2% | 1,297/1,392 |
| **Toasty Mittens** | 90.8% | 1,313/1,446 |
| **Music Box** | 90.5% | 994/1,099 |
| **Golden Pearl** | 86.4% | 1,613/1,867 |
| **Pandora's Box** | 86.0% | 551/641 |
| **Small Capsule** | 82.5% | 772/936 |
| **Pael's Legion** | 80.8% | 1,143/1,415 |
| **Jewelry Box** | 79.6% | 1,109/1,393 |
| **Cursed Pearl** | 79.1% | 1,285/1,624 |
| **Signet Ring** | 78.4% | 1,069/1,363 |

## Act Boss Matchups
| Act | Boss | Faced | Win Rate | Deaths |
|---|---|---:|---:|---:|
| Act 1 | The Kin | 2,747 | 82.0% | 0 |
| Act 1 | Lagavulin Matriarch | 2,710 | 85.8% | 0 |
| Act 1 | Soul Fysh | 2,682 | 82.1% | 0 |
| Act 1 | Ceremonial Beast | 2,673 | 80.4% | 0 |
| Act 1 | Waterfall Giant | 2,601 | 85.5% | 0 |
| Act 1 | Vantom | 2,587 | 76.1% | 0 |
| Act 2 | Kaiser Crab | 5,084 | 88.1% | 0 |
| Act 2 | Knowledge Demon | 5,006 | 87.2% | 0 |
| Act 2 | The Insatiable | 4,892 | 87.4% | 0 |
| Act 3 | Aeonglass | 4,807 | 90.4% | 0 |
| Act 3 | Queen | 4,785 | 91.6% | 0 |
| Act 3 | Test Subject | 4,775 | 92.0% | 0 |

---
Interactive Explorer: https://botthespire.com/#NECROBINDER/cards · Steam Workshop `#3864044787` · GitHub `andrew-erlanger/BotTheSpire`
