# Design System — Personal OS 2027

Dark-mode bento-grid aesthetic inspired by tactile, high-contrast personal dashboards.

## Color Tokens

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#0b0c10` | Main app background (deep dark) |
| `--bg-card` | `#111216` | Bento card surface (`bg-[#111216]`) |
| `--bg-card-hover` | `#181920` | Interactive card / item hover |
| `--border-subtle` | `rgba(255, 255, 255, 0.10)` | 1px bento card border (`border-white/10`) |
| `--border-active` | `rgba(255, 255, 255, 0.16)` | Focused inputs / active cards |
| `--text-primary` | `#FAFAFA` | Primary headings & metrics |
| `--text-secondary` | `#A1A1AA` | Labels, subtitles, timestamps |
| `--text-muted` | `#52525B` | Placeholders, empty states |

### Semantic Widget Accents
- **Completion Ring / Primary**: `#10B981` (Emerald)
- **Water**: `#38BDF8` (Sky)
- **Sleep**: `#818CF8` (Indigo)
- **Move**: `#FB923C` (Orange)
- **Reading**: `#FBBF24` (Amber)
- **Energy / Streaks**: `#F43F5E` (Rose)
- **Mind Maps / Life Wheel**: `#A78BFA` (Violet)

## Layout & Spacing
- **Card Radius**: `rounded-2xl` (`16px`)
- **Card Padding**: `p-5` (`20px`)
- **Bento Grid Gap**: `gap-4` (`16px`)
- **Desktop Container**: `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`
- **Typography**: Clean geometric sans (`Inter` or `Plus Jakarta Sans`) + `tabular-nums` for all counters, clocks, and metrics.
