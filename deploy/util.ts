export const logTokenInfo = (tokenName: string, address: string, networkName: string) => {
  const cyan = '\x1b[36m';
  const green = '\x1b[32m';
  const reset = '\x1b[0m';

  console.log(
    `${cyan}${tokenName}${reset} address: ${green}${address}${reset} network: ${networkName}`,
  );
};

export const logVerificationPath = (tokenName: string, network: string, hash: any) => {
  const yellow = '\x1b[33m';
  const reset = '\x1b[0m';
  const green = '\x1b[32m';

  const path = `deployments/${network}/solcInputs/${yellow}${hash}.json${reset}`;

  console.log(`${green}${tokenName}${reset} : verify contract from json at path: ${path}`);
};
