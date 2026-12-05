# Builds packages/dev-frontend (the site at liquity.cp0x.com) from source and serves it with nginx.
#
# The build output is static and the same for every platform, so it is built once on the
# build machine's own platform; only the nginx stage is per-platform.
#
# Runtime settings go into config.json, written at container start from the environment
# (packages/dev-frontend/docker-entrypoint.d/99-frontend-config.sh):
#   FRONTEND_TAG    address registered as the Liquity frontend (kickback rate)
#   INFURA_API_KEY  optional, adds an Infura websocket for faster updates
#   TESTNET_ONLY    optional, "true" refuses mainnet

# ---------- builder ----------
# The monorepo needs Node 14-16 (package.json engines) and yarn 1.19 from .yarn/releases.
FROM --platform=$BUILDPLATFORM node:16-bullseye AS builder

WORKDIR /app

COPY . .

# --ignore-scripts: the root "prepare" script would compile the Solidity contracts and generate
# docs, neither of which the frontend needs. The libraries it uses are built explicitly below;
# lib-ethers uses its committed contract types and deployments.
RUN yarn install --frozen-lockfile --ignore-scripts --network-timeout 600000

RUN yarn workspace @liquity/providers prepare \
 && yarn workspace @liquity/lib-base prepare:tsc \
 && yarn workspace @liquity/lib-ethers prepare:deployments \
 && yarn workspace @liquity/lib-ethers prepare:tsc \
 && yarn workspace @liquity/lib-react prepare:tsc

RUN NODE_OPTIONS=--max-old-space-size=4096 yarn workspace @liquity/dev-frontend build

# ---------- runner ----------
FROM nginx:1.27-alpine

COPY packages/dev-frontend/etc /etc
COPY packages/dev-frontend/docker-entrypoint.d /docker-entrypoint.d
COPY --from=builder /app/packages/dev-frontend/build /usr/share/nginx/html

EXPOSE 80
