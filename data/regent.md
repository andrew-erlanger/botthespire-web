# Slay the Spire 2 — Regent Ascension 10 Strategy Summary (16,000 Blind Games)

Source: **BotTheSpire 100K Meta Explorer** (`https://botthespire.com/#REGENT/cards`) · Model: `YuuLuo/spirenet v2.1 (MIT) · REGENT-S58`

## Headline Metrics
- **A10 Win Rate**: **86.40%** (`13,824/16,000`, 95% CI `85.9–86.9%`)
- **Winning Deck Size**: Median **31.0** cards (IQR `29.0–34.0`, mean `31.63`) vs. Losses median `27.0`
- **Skip Rate by Act**: Overall `40.2%` (Act 1 `27.0%` → Act 2 `49.9%` → Act 3 `44.3%`)
- **Campfire Mix**: Smith `48.7%` · Rest `47.2%`
- **Macro Pace**: `7.6` Elites/win · `1.68` Removals/win · Mean Floor `47.43`

## Top 25 Highest-Picked Cards (`offered ≥ 200`)
| Card | Rarity | Type | Pick Rate | Picked / Offered | In Win Decks | Win Lift |
|---|---|---|---:|---:|---:|---:|
| **Manifest Authority** | Uncommon | Skill | **90.0%** | 8,256/9,168 | 50.4% | +0.0pp |
| **Shrug It Off** | Common | Skill | **87.3%** | 199/228 | 1.3% | +7.3pp |
| **Big Bang** | Rare | Skill | **84.1%** | 4,267/5,073 | 28.0% | -0.7pp |
| **Spectrum Shift** | Uncommon | Power | **83.6%** | 8,663/10,359 | 62.9% | -0.4pp |
| **Make It So** | Rare | Attack | **83.0%** | 4,192/5,048 | 26.7% | -2.1pp |
| **Know Thy Place** | Common | Skill | **77.1%** | 20,240/26,264 | 86.0% | -2.1pp |
| **Arsenal** | Rare | Power | **73.7%** | 4,081/5,541 | 27.7% | -2.5pp |
| **Tyranny** | Rare | Power | **72.1%** | 3,977/5,518 | 27.9% | -2.1pp |
| **Bombardment** | Rare | Attack | **67.4%** | 3,493/5,180 | 23.2% | -0.5pp |
| **Void Form** | Rare | Power | **62.6%** | 3,297/5,268 | 21.6% | -0.7pp |
| **Gamma Blast** | Uncommon | Attack | **61.2%** | 6,262/10,226 | 51.9% | -2.4pp |
| **GUARDS!!!** | Rare | Skill | **60.4%** | 3,130/5,180 | 20.3% | -0.3pp |
| **Gather Light** | Common | Skill | **60.2%** | 16,542/27,498 | 77.5% | -0.5pp |
| **Bundle of Joy** | Rare | Skill | **55.2%** | 2,898/5,249 | 19.2% | -0.8pp |
| **Orbit** | Uncommon | Power | **51.5%** | 5,699/11,058 | 43.7% | -0.2pp |
| **Pillar of Creation** | Uncommon | Power | **48.8%** | 5,436/11,138 | 44.7% | +3.4pp |
| **Bulwark** | Uncommon | Skill | **46.4%** | 4,930/10,626 | 32.2% | -1.2pp |
| **Monarch's Gaze** | Rare | Power | **45.6%** | 2,472/5,427 | 16.4% | -0.7pp |
| **Blade Dance** | Common | Skill | **42.6%** | 89/209 | 0.6% | +0.5pp |
| **Collision Course** | Common | Attack | **42.0%** | 12,722/30,272 | 64.6% | -1.4pp |
| **Cloak and Dagger** | Common | Skill | **38.7%** | 82/212 | 0.5% | +0.8pp |
| **Comet** | Rare | Attack | **38.6%** | 2,162/5,604 | 15.2% | -2.8pp |
| **I Am Invincible** | Rare | Skill | **38.5%** | 2,026/5,269 | 13.9% | -0.7pp |
| **Taunt** | Common | Skill | **37.2%** | 81/218 | 0.5% | -3.5pp |
| **Reflect** | Uncommon | Skill | **36.4%** | 3,923/10,791 | 25.1% | -1.0pp |

## Bottom 25 Most-Skipped / Trap Cards (`offered ≥ 200`)
| Card | Rarity | Type | Pick Rate | Picked / Offered | In Win Decks |
|---|---|---|---:|---:|---:|
| Terraforming | Uncommon | Skill | 0.0% | 0/13,021 | 1.0% |
| CHARGE!! | Uncommon | Skill | 0.0% | 0/12,724 | 0.4% |
| Seven Stars | Rare | Attack | 0.0% | 0/6,410 | 0.7% |
| Royalties | Rare | Power | 0.0% | 0/6,403 | 0.7% |
| The Smith | Rare | Skill | 0.0% | 0/6,281 | 0.6% |
| Setup Strike | Common | Attack | 0.0% | 0/308 | 0.0% |
| Breakthrough | Common | Attack | 0.0% | 0/300 | 0.0% |
| Molten Fist | Common | Attack | 0.0% | 0/288 | 0.0% |
| Cinder | Common | Attack | 0.0% | 0/268 | 0.0% |
| Ricochet | Common | Attack | 0.0% | 0/266 | 0.0% |
| Hellraiser | Rare | Power | 0.0% | 0/257 | 0.0% |
| Deadly Poison | Common | Skill | 0.0% | 0/234 | 0.0% |
| Primal Force | Rare | Skill | 0.0% | 0/232 | 0.0% |
| Feed | Rare | Attack | 0.0% | 0/219 | 0.0% |
| Flick-Flack | Common | Attack | 0.0% | 0/219 | 0.0% |
| Untouchable | Common | Skill | 0.0% | 0/219 | 0.0% |
| Murder | Rare | Attack | 0.0% | 0/212 | 0.0% |
| Knife Trap | Rare | Skill | 0.0% | 0/208 | 0.0% |
| One-Two Punch | Rare | Skill | 0.0% | 0/208 | 0.0% |
| Conqueror | Uncommon | Skill | 0.0% | 1/12,540 | 1.0% |
| Crescent Spear | Common | Attack | 0.0% | 7/35,316 | 2.0% |
| Seeking Edge | Rare | Power | 0.0% | 2/6,561 | 0.8% |
| Summon Forth | Uncommon | Skill | 0.1% | 7/13,058 | 1.3% |
| Heirloom Hammer | Rare | Attack | 0.1% | 4/6,217 | 1.1% |
| Radiate | Uncommon | Attack | 0.1% | 11/12,772 | 1.6% |

## Top 15 Highest Win-Rate Lift Cards (`picked ≥ 100`)
| Card | Pick Rate | WR Picked | WR Not Picked | Win Lift |
|---|---:|---:|---:|---:|
| **Shrug It Off** | 87.3% | 93.5% | 86.2% | **+7.3pp** |
| **Resonance** | 1.6% | 93.7% | 88.8% | **+4.9pp** |
| **Black Hole** | 1.4% | 93.6% | 88.9% | **+4.7pp** |
| **Pillar of Creation** | 48.8% | 92.3% | 88.9% | **+3.4pp** |
| **Particle Wall** | 35.1% | 90.8% | 88.5% | **+2.4pp** |
| **Child of the Stars** | 14.9% | 91.4% | 89.3% | **+2.1pp** |
| **Glimmer** | 13.4% | 90.2% | 88.7% | **+1.5pp** |
| **Prophesize** | 6.6% | 90.8% | 89.2% | **+1.5pp** |
| **BEGONE!** | 31.9% | 90.1% | 89.1% | **+1.0pp** |
| **Glow** | 27.6% | 90.0% | 89.1% | **+0.9pp** |
| **Alignment** | 4.5% | 90.0% | 89.1% | **+0.9pp** |
| **Supermassive** | 32.0% | 89.8% | 89.2% | **+0.7pp** |
| **Pale Blue Dot** | 20.0% | 90.7% | 90.2% | **+0.5pp** |
| **Genesis** | 6.6% | 91.5% | 91.2% | **+0.4pp** |
| **Manifest Authority** | 90.0% | 90.7% | 90.7% | **+0.0pp** |

## Top 15 Permanent Card Removals
| Card | Total Removed | Share of Removals | Act 1 / 2 / 3 |
|---|---:|---:|---:|
| **Strike** | 17,821 | 69.19% | 4,917 / 8,162 / 4,742 |
| **Clumsy** | 3,492 | 13.56% | 497 / 1,632 / 1,363 |
| **Injury** | 912 | 3.54% | 273 / 488 / 151 |
| **Defend** | 743 | 2.88% | 0 / 332 / 411 |
| **Doubt** | 667 | 2.59% | 0 / 181 / 486 |
| **Shame** | 359 | 1.39% | 0 / 82 / 277 |
| **Regret** | 167 | 0.65% | 0 / 95 / 72 |
| **Normality** | 149 | 0.58% | 0 / 97 / 52 |
| **Decay** | 135 | 0.52% | 0 / 84 / 51 |
| **CHARGE!!** | 133 | 0.52% | 4 / 41 / 88 |
| **Debt** | 124 | 0.48% | 0 / 81 / 43 |
| **Writhe** | 118 | 0.46% | 0 / 75 / 43 |
| **Entrench** | 103 | 0.4% | 46 / 46 / 11 |
| **Dual Wield** | 79 | 0.31% | 34 / 36 / 9 |
| **Astral Pulse** | 62 | 0.24% | 0 / 15 / 47 |

## Top 15 Smith Upgrade Priorities (`eligible ≥ 100`)
| Card | Upgrade Priority | Chosen / Eligible |
|---|---:|---:|
| **Arsenal** | **98.2%** | 3,646/3,712 |
| **Apotheosis** | **97.2%** | 422/434 |
| **Tyranny** | **95.4%** | 3,641/3,816 |
| **Prowess** | **90.5%** | 1,045/1,155 |
| **Eternal Armor** | **84.6%** | 1,001/1,183 |
| **Calamity** | **80.4%** | 980/1,219 |
| **Pale Blue Dot** | **75.8%** | 2,262/2,986 |
| **Bombardment** | **71.4%** | 2,651/3,714 |
| **Afterimage** | **67.5%** | 83/123 |
| **Pillar of Creation** | **65.6%** | 5,174/7,887 |
| **Mayhem** | **65.2%** | 876/1,344 |
| **Photon Cut** | **63.6%** | 4,922/7,738 |
| **Toric Toughness** | **63.3%** | 1,108/1,751 |
| **Orbit** | **60.5%** | 4,958/8,194 |
| **Relax** | **57.0%** | 665/1,166 |

## Top 15 Ancient / Boss Relics
| Relic | Pick Rate | Picked / Offered |
|---|---:|---:|
| **Nutritious Oyster** | 100.0% | 1,045/1,045 |
| **Stone Humidifier** | 100.0% | 1,017/1,017 |
| **Prismatic Gem** | 100.0% | 516/516 |
| **Pael's Blood** | 99.0% | 1,528/1,544 |
| **Crossbow** | 98.8% | 1,364/1,380 |
| **Music Box** | 98.4% | 1,191/1,211 |
| **Pael's Legion** | 92.9% | 1,408/1,515 |
| **Lava Rock** | 92.7% | 855/922 |
| **Pandora's Box** | 90.6% | 635/701 |
| **Brilliant Scarf** | 86.1% | 1,155/1,341 |
| **Small Capsule** | 85.4% | 793/929 |
| **Philosopher's Stone** | 84.2% | 581/690 |
| **Winged Boots** | 83.6% | 1,796/2,148 |
| **Large Capsule** | 81.8% | 1,315/1,607 |
| **Toy Box** | 80.5% | 944/1,172 |

## Act Boss Matchups
| Act | Boss | Faced | Win Rate | Deaths |
|---|---|---:|---:|---:|
| Act 1 | Waterfall Giant | 2,739 | 85.0% | 0 |
| Act 1 | Vantom | 2,722 | 85.6% | 0 |
| Act 1 | The Kin | 2,650 | 86.8% | 0 |
| Act 1 | Soul Fysh | 2,647 | 87.1% | 0 |
| Act 1 | Ceremonial Beast | 2,642 | 86.0% | 0 |
| Act 1 | Lagavulin Matriarch | 2,600 | 88.0% | 0 |
| Act 2 | The Insatiable | 5,240 | 90.1% | 0 |
| Act 2 | Knowledge Demon | 5,182 | 88.9% | 0 |
| Act 2 | Kaiser Crab | 5,123 | 87.7% | 0 |
| Act 3 | Queen | 5,126 | 91.5% | 0 |
| Act 3 | Test Subject | 5,017 | 92.5% | 0 |
| Act 3 | Aeonglass | 4,908 | 91.5% | 0 |

---
Interactive Explorer: https://botthespire.com/#REGENT/cards · Steam Workshop `#3864044787` · GitHub `andrew-erlanger/BotTheSpire`
