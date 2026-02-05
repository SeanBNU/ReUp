# ReUp - Used Clothing Pickup Service

A mobile-first web app MVP for a used clothing pickup service.

## Features

- **Balance Display**: View your current earnings balance
- **Two Pickup Options**:
  - Pay $5 for pickup (donate/dispose clothes)
  - Get paid for your clothes (sell to ReUp)
- **Clothing Valuation**: Photo upload, weight estimation, and material type selection with real-time value calculation
- **Scheduling**: Pick a day, time, and location for pickup

## Tech Stack

- Next.js 14
- TypeScript
- Tailwind CSS
- Lucide Icons

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

## Deploy to Vercel

1. Push this code to a GitHub repository
2. Go to [vercel.com](https://vercel.com)
3. Import your repository
4. Deploy!

## Pricing Model

Material coefficients (per lb):
- Denim: $3.00/lb
- Leather: $4.50/lb
- Cashmere: $5.00/lb
- Silk: $3.50/lb
- Wool: $2.50/lb
- Linen: $1.50/lb
- Cotton: $0.75/lb
- Polyester: $0.50/lb
- Other: $1.00/lb

Example: 2 lbs of denim = $6.00
