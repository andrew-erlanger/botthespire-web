# Slay the Spire 2 — Fool Ascension 10 Strategy Summary (16,000 Blind Games)

Source: **BotTheSpire 100K Meta Explorer** (`https://botthespire.com/#FOOL/cards`) · Model: `YuuLuo/spirenet v2.1 (MIT) · FOOL-S44f`

## Headline Metrics
- **A10 Win Rate**: **72.22%** (`11,555/16,000`, 95% CI `71.5–72.9%`)
- **Winning Deck Size**: Median **30.0** cards (IQR `28.0–33.0`, mean `30.87`) vs. Losses median `26.0`
- **Skip Rate by Act**: Overall `42.6%` (Act 1 `26.9%` → Act 2 `51.8%` → Act 3 `51.4%`)
- **Campfire Mix**: Smith `48.0%` · Rest `49.0%`
- **Macro Pace**: `7.7` Elites/win · `1.97` Removals/win · Mean Floor `45.35`

## Top 25 Highest-Picked Cards (`offered ≥ 200`)
| Card | Rarity | Type | Pick Rate | Picked / Offered | In Win Decks | Win Lift |
|---|---|---|---:|---:|---:|---:|
| **Prowess** | Uncommon | Power | **92.0%** | 184/200 | 9.8% | -13.6pp |
| **Thrumming Hatchet** | Uncommon | Attack | **90.5%** | 209/231 | 3.8% | -0.5pp |
| **Mythic Form** | Rare | Power | **89.8%** | 4,478/4,986 | 30.9% | -8.6pp |
| **Cho Limbs** | Uncommon | Skill | **88.0%** | 7,954/9,036 | 54.3% | +1.7pp |
| **Wah Cho** | Uncommon | Attack | **86.4%** | 7,971/9,223 | 52.2% | +0.2pp |
| **Shockwave** | Uncommon | Skill | **81.2%** | 169/208 | 7.1% | -12.4pp |
| **Hobbling Shot** | Uncommon | Attack | **81.0%** | 7,791/9,617 | 58.5% | -2.3pp |
| **Motif** | Rare | Power | **79.8%** | 3,977/4,985 | 28.0% | -1.3pp |
| **Cho Ki** | Uncommon | Skill | **79.5%** | 7,389/9,298 | 47.7% | -0.3pp |
| **Flash of Steel** | Uncommon | Attack | **77.6%** | 173/223 | 8.0% | +8.9pp |
| **Wah Symphony** | Rare | Attack | **76.5%** | 3,840/5,021 | 26.9% | -1.5pp |
| **Serrated Arrows** | Uncommon | Power | **74.8%** | 7,911/10,570 | 61.5% | -0.2pp |
| **Ki Rest** | Uncommon | Skill | **70.1%** | 6,453/9,205 | 45.3% | +5.7pp |
| **Finesse** | Uncommon | Skill | **69.5%** | 141/203 | 6.1% | -6.1pp |
| **Bounce** | Rare | Skill | **69.3%** | 3,604/5,197 | 27.8% | -3.7pp |
| **Hidden Roots** | Uncommon | Power | **60.7%** | 6,488/10,688 | 47.2% | -3.9pp |
| **Cho Firm** | Common | Skill | **59.0%** | 16,431/27,869 | 79.7% | -2.0pp |
| **Seeker Strike** | Uncommon | Attack | **57.4%** | 128/223 | 3.4% | +1.6pp |
| **Ki Whip** | Common | Attack | **56.9%** | 15,892/27,921 | 77.6% | +0.2pp |
| **Discovery** | Uncommon | Skill | **55.0%** | 115/209 | 4.1% | -7.0pp |
| **Dark Shackles** | Uncommon | Skill | **53.4%** | 109/204 | 6.2% | -0.1pp |
| **Wah Cho Ki** | Rare | Attack | **53.2%** | 2,642/4,962 | 18.9% | -0.3pp |
| **Omnislice** | Uncommon | Attack | **52.2%** | 118/226 | 1.9% | +1.5pp |
| **Deep Stretch** | Common | Skill | **51.1%** | 14,484/28,351 | 76.9% | -4.2pp |
| **Trick Shot** | Uncommon | Attack | **49.8%** | 5,121/10,286 | 35.5% | -4.5pp |

## Bottom 25 Most-Skipped / Trap Cards (`offered ≥ 200`)
| Card | Rarity | Type | Pick Rate | Picked / Offered | In Win Decks |
|---|---|---|---:|---:|---:|
| Timber | Uncommon | Attack | 0.0% | 0/13,047 | 0.9% |
| Ennui | Rare | Power | 0.0% | 0/6,415 | 0.2% |
| Simpleton | Rare | Power | 0.0% | 0/6,212 | 0.6% |
| Show Off | Rare | Skill | 0.0% | 0/6,076 | 1.0% |
| Quietus | Rare | Skill | 0.0% | 0/6,036 | 0.2% |
| Optimism | Rare | Skill | 0.0% | 0/6,033 | 0.7% |
| Conflagration | Rare | Attack | 0.0% | 0/251 | 0.0% |
| One-Two Punch | Rare | Skill | 0.0% | 0/248 | 0.0% |
| Fiend Fire | Rare | Attack | 0.0% | 0/237 | 0.0% |
| Hellraiser | Rare | Power | 0.0% | 0/230 | 0.0% |
| Pact's End | Rare | Attack | 0.0% | 0/229 | 0.0% |
| Cinder | Common | Attack | 0.0% | 0/228 | 0.0% |
| Sword Boomerang | Common | Attack | 0.0% | 0/227 | 0.0% |
| Barricade | Rare | Power | 0.0% | 0/225 | 0.0% |
| Purity | Uncommon | Skill | 0.0% | 0/224 | 0.3% |
| Thrash | Rare | Attack | 0.0% | 0/219 | 0.0% |
| Breakthrough | Common | Attack | 0.0% | 0/216 | 0.0% |
| Tear Asunder | Rare | Attack | 0.0% | 0/216 | 0.0% |
| Panic Button | Uncommon | Skill | 0.0% | 0/215 | 0.3% |
| Perfected Strike | Common | Attack | 0.0% | 0/212 | 0.0% |
| Restlessness | Uncommon | Skill | 0.0% | 0/207 | 0.3% |
| Dark Embrace | Rare | Power | 0.0% | 0/202 | 0.0% |
| Molten Fist | Common | Attack | 0.0% | 0/200 | 0.0% |
| Recall | Common | Skill | 0.0% | 4/35,937 | 2.3% |
| Nock | Common | Skill | 0.0% | 3/35,475 | 2.3% |

## Top 15 Highest Win-Rate Lift Cards (`picked ≥ 100`)
| Card | Pick Rate | WR Picked | WR Not Picked | Win Lift |
|---|---:|---:|---:|---:|
| **Flash of Steel** | 77.6% | 80.9% | 72.0% | **+8.9pp** |
| **Ki Chant** | 20.1% | 83.9% | 76.0% | **+7.9pp** |
| **Ki Rest** | 70.1% | 81.6% | 75.9% | **+5.7pp** |
| **Song Path** | 12.8% | 79.8% | 77.0% | **+2.9pp** |
| **Wah Ki** | 41.7% | 79.3% | 76.6% | **+2.8pp** |
| **Coda** | 10.2% | 83.1% | 80.8% | **+2.3pp** |
| **Cho Limbs** | 88.0% | 80.7% | 78.9% | **+1.7pp** |
| **Seeker Strike** | 57.4% | 74.2% | 72.6% | **+1.6pp** |
| **Omnislice** | 52.2% | 73.7% | 72.2% | **+1.5pp** |
| **Yah!** | 12.0% | 81.0% | 79.7% | **+1.2pp** |
| **Whistling Arrows** | 29.5% | 78.9% | 77.7% | **+1.2pp** |
| **Ki Hop** | 33.9% | 78.3% | 77.7% | **+0.6pp** |
| **Growth** | 2.3% | 78.6% | 78.3% | **+0.3pp** |
| **Wah Cho** | 86.4% | 80.3% | 80.0% | **+0.2pp** |
| **Ki Whip** | 56.9% | 79.2% | 79.0% | **+0.2pp** |

## Top 15 Permanent Card Removals
| Card | Total Removed | Share of Removals | Act 1 / 2 / 3 |
|---|---:|---:|---:|
| **Strike** | 20,278 | 71.61% | 5,751 / 8,076 / 6,451 |
| **Clumsy** | 3,760 | 13.28% | 569 / 1,566 / 1,625 |
| **Defend** | 1,273 | 4.5% | 0 / 611 / 662 |
| **Doubt** | 725 | 2.56% | 3 / 167 / 555 |
| **Shame** | 408 | 1.44% | 1 / 102 / 305 |
| **Regret** | 272 | 0.96% | 3 / 87 / 182 |
| **Debt** | 154 | 0.54% | 1 / 86 / 67 |
| **Injury** | 148 | 0.52% | 8 / 85 / 55 |
| **Normality** | 143 | 0.5% | 0 / 93 / 50 |
| **Decay** | 140 | 0.49% | 0 / 84 / 56 |
| **Writhe** | 121 | 0.43% | 0 / 66 / 55 |
| **Sorrowful Strike** | 111 | 0.39% | 0 / 30 / 81 |
| **Ennui** | 81 | 0.29% | 4 / 44 / 33 |
| **Quietus** | 71 | 0.25% | 6 / 35 / 30 |
| **Simpleton** | 45 | 0.16% | 3 / 22 / 20 |

## Top 15 Smith Upgrade Priorities (`eligible ≥ 100`)
| Card | Upgrade Priority | Chosen / Eligible |
|---|---:|---:|
| **Apotheosis** | **100.0%** | 717/717 |
| **Prowess** | **98.1%** | 1,320/1,345 |
| **Wah Symphony** | **96.0%** | 3,434/3,577 |
| **Hobbling Shot** | **91.3%** | 7,827/8,569 |
| **Mind Blast** | **83.8%** | 134/160 |
| **Calamity** | **82.2%** | 871/1,059 |
| **Eternal Armor** | **79.3%** | 426/537 |
| **Bounce** | **75.3%** | 3,077/4,084 |
| **Unmovable** | **71.3%** | 97/136 |
| **Relax** | **66.9%** | 631/943 |
| **Wah Cho Ki** | **65.8%** | 1,895/2,879 |
| **Shockwave** | **62.2%** | 838/1,347 |
| **Wah Touch** | **61.8%** | 5,531/8,945 |
| **Divine Shot** | **58.0%** | 960/1,656 |
| **Motif** | **57.4%** | 2,780/4,845 |

## Top 15 Ancient / Boss Relics
| Relic | Pick Rate | Picked / Offered |
|---|---:|---:|
| **Stone Humidifier** | 100.0% | 1,042/1,042 |
| **Toasty Mittens** | 99.9% | 1,505/1,506 |
| **Pael's Blood** | 99.7% | 1,466/1,470 |
| **Archaic Tooth** | 99.3% | 2,116/2,131 |
| **Pael's Legion** | 97.2% | 1,418/1,459 |
| **Neow's Torment** | 96.5% | 2,064/2,139 |
| **Crossbow** | 92.0% | 1,201/1,306 |
| **Nutritious Oyster** | 90.9% | 971/1,068 |
| **Lava Rock** | 88.7% | 809/912 |
| **Small Capsule** | 86.4% | 822/951 |
| **Music Box** | 84.7% | 905/1,068 |
| **Signet Ring** | 82.5% | 1,045/1,267 |
| **Jeweled Mask** | 82.0% | 899/1,097 |
| **Phial Holster** | 80.5% | 1,519/1,887 |
| **Runic Pyramid** | 77.7% | 537/691 |

## Act Boss Matchups
| Act | Boss | Faced | Win Rate | Deaths |
|---|---|---:|---:|---:|
| Act 1 | Lagavulin Matriarch | 2,735 | 70.9% | 0 |
| Act 1 | Soul Fysh | 2,706 | 71.8% | 0 |
| Act 1 | Vantom | 2,685 | 69.5% | 0 |
| Act 1 | Waterfall Giant | 2,673 | 70.3% | 0 |
| Act 1 | The Kin | 2,615 | 76.9% | 0 |
| Act 1 | Ceremonial Beast | 2,586 | 74.1% | 0 |
| Act 2 | Kaiser Crab | 5,026 | 77.5% | 0 |
| Act 2 | The Insatiable | 4,884 | 78.6% | 0 |
| Act 2 | Knowledge Demon | 4,855 | 78.7% | 0 |
| Act 3 | Queen | 4,695 | 81.9% | 0 |
| Act 3 | Test Subject | 4,637 | 85.2% | 0 |
| Act 3 | Aeonglass | 4,572 | 82.2% | 0 |

---
Interactive Explorer: https://botthespire.com/#FOOL/cards · Steam Workshop `#3864044787` · GitHub `andrew-erlanger/BotTheSpire`
