import React, { useState } from "react";
import { useWeb3React } from "@web3-react/core";
import { Button, Flex, Heading, Paragraph } from "theme-ui";

import { revokeWalletPermissions, setAutoConnectDisabled } from "../connectors/autoConnect";
import { Icon } from "./Icon";

const MAINNET_CHAIN_ID = "0x1";

const networkNames: Record<number, string> = {
  1: "Ethereum Mainnet",
  10: "Optimism",
  56: "BNB Chain",
  100: "Gnosis",
  137: "Polygon",
  324: "zkSync Era",
  8453: "Base",
  42161: "Arbitrum One",
  43114: "Avalanche",
  59144: "Linea",
  81457: "Blast",
  534352: "Scroll",
  17000: "Holesky",
  560048: "Hoodi",
  11155111: "Sepolia"
};

const networkName = (chainId: number) => networkNames[chainId] ?? `chain ID ${chainId}`;

const errorCode = (error: unknown) =>
  typeof error === "object" && error !== null && "code" in error
    ? (error as { code: unknown }).code
    : undefined;

type UnsupportedNetworkProps = {
  chainId: number;
};

export const UnsupportedNetwork: React.FC<UnsupportedNetworkProps> = ({ chainId }) => {
  const { deactivate } = useWeb3React<unknown>();
  const [switching, setSwitching] = useState(false);
  const [switchError, setSwitchError] = useState<string>();

  const canSwitch = typeof window.ethereum?.request === "function";

  const switchToMainnet = async () => {
    setSwitchError(undefined);
    setSwitching(true);

    try {
      await window.ethereum?.request?.({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: MAINNET_CHAIN_ID }]
      });
      // The wallet emits "chainChanged" and the app reloads the Liquity connection on its own.
    } catch (error) {
      if (errorCode(error) !== 4001) {
        // 4001: the user closed the request in the wallet, nothing to report
        setSwitchError(
          "Your wallet didn't switch the network. Please switch to Ethereum Mainnet in the wallet itself."
        );
      }
    } finally {
      setSwitching(false);
    }
  };

  const disconnect = async () => {
    setAutoConnectDisabled(true);
    await revokeWalletPermissions();
    deactivate();
  };

  return (
    <Flex
      sx={{
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
        px: 3,
        textAlign: "center"
      }}
    >
      <Heading sx={{ mb: 3 }}>
        <Icon name="exclamation-triangle" /> Liquity is not deployed on {networkName(chainId)}.
      </Heading>

      <Paragraph sx={{ mb: 4 }}>
        Your wallet is connected to {networkName(chainId)}. Please switch it to Ethereum Mainnet.
      </Paragraph>

      <Flex sx={{ flexDirection: ["column", "row"], alignItems: "center" }}>
        {canSwitch && (
          <Button
            sx={{ mr: [0, 3], mb: [2, 0], width: ["100%", "auto"] }}
            disabled={switching}
            onClick={switchToMainnet}
          >
            {switching ? "Confirm in your wallet…" : "Switch to Ethereum Mainnet"}
          </Button>
        )}

        <Button variant="outline" sx={{ width: ["100%", "auto"] }} onClick={disconnect}>
          Disconnect
        </Button>
      </Flex>

      {switchError && <Paragraph sx={{ mt: 3, color: "danger" }}>{switchError}</Paragraph>}
    </Flex>
  );
};
