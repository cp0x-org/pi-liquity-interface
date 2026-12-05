// The browser wallet keeps its own list of sites it is connected to, so the app reconnects on its
// own on every visit. After the user presses "Disconnect" we remember it here and stop doing that
// until they press "Connect" again.

const STORAGE_KEY = "liquity.walletDisconnected";

export const isAutoConnectDisabled = (): boolean => {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
};

export const setAutoConnectDisabled = (disabled: boolean): void => {
  try {
    if (disabled) {
      window.localStorage.setItem(STORAGE_KEY, "true");
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // localStorage unavailable (e.g. private mode): nothing to remember
  }
};

// Ask the wallet to forget this site too. Supported by MetaMask and some others; ignored elsewhere.
export const revokeWalletPermissions = async (): Promise<void> => {
  try {
    await window.ethereum?.request?.({
      method: "wallet_revokePermissions",
      params: [{ eth_accounts: {} }]
    });
  } catch {
    // not supported by this wallet: the localStorage flag is enough
  }
};
