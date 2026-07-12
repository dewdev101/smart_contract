import * as dotenv from 'dotenv';
dotenv.config();
const VENDOR = process.env.VENDOR_NON_PRD;
const CONTAINER = process.env.CONTAINER__NON_PRD;
export const ACCESSORY_TRAITS = {
  ASSET_ID_1: [
    `https://${CONTAINER}/customer/vendors/${VENDOR}/metadata/accessory/1/0`,
    `https://${CONTAINER}/customer/vendors/${VENDOR}/metadata/accessory/1/1`,
    `https://${CONTAINER}/customer/vendors/${VENDOR}/metadata/accessory/1/2`,
    `https://${CONTAINER}/customer/vendors/${VENDOR}/metadata/accessory/1/3`,
    `https://${CONTAINER}/customer/vendors/${VENDOR}/metadata/accessory/1/4`,
    `https://${CONTAINER}/customer/vendors/${VENDOR}/metadata/accessory/1/5`,
    `https://${CONTAINER}/customer/vendors/${VENDOR}/metadata/accessory/1/6`,
    `https://${CONTAINER}/customer/vendors/${VENDOR}/metadata/accessory/1/7`,
    `https://${CONTAINER}/customer/vendors/${VENDOR}/metadata/accessory/1/8`,
    `https://${CONTAINER}/customer/vendors/${VENDOR}/metadata/accessory/1/9`,
    `https://${CONTAINER}/customer/vendors/${VENDOR}/metadata/accessory/1/10`,
    `https://${CONTAINER}/customer/vendors/${VENDOR}/metadata/accessory/1/11`,
  ],
  ASSET_ID_2: [`https://${CONTAINER}/customer/vendors/${VENDOR}/metadata/accessory/2/0`],
  ASSET_ID_3: [`https://${CONTAINER}/customer/vendors/${VENDOR}/metadata/accessory/3/0`],
  ASSET_ID_4: [`https://${CONTAINER}/customer/vendors/${VENDOR}/metadata/accessory/4/0`],
  ASSET_ID_5: [`https://${CONTAINER}/customer/vendors/${VENDOR}/metadata/accessory/5/0`],
  ASSET_ID_6: [`https://${CONTAINER}/customer/vendors/${VENDOR}/metadata/accessory/6/0`],
  ASSET_ID_7: [`https://${CONTAINER}/customer/vendors/${VENDOR}/metadata/accessory/7/0`],
  ASSET_ID_8: [`https://${CONTAINER}/customer/vendors/${VENDOR}/metadata/accessory/8/0`],
  ASSET_ID_9: [`https://${CONTAINER}/customer/vendors/${VENDOR}/metadata/accessory/9/0`],
  ASSET_ID_10: [`https://${CONTAINER}/customer/vendors/${VENDOR}/metadata/accessory/10/0`],
  ASSET_ID_11: [`https://${CONTAINER}/customer/vendors/${VENDOR}/metadata/accessory/11/0`],
  ASSET_ID_12: [`https://${CONTAINER}/customer/vendors/${VENDOR}/metadata/accessory/12/0`],
  ASSET_ID_13: [`https://${CONTAINER}/customer/vendors/${VENDOR}/metadata/accessory/13/0`],
  ASSET_ID_14: [`https://${CONTAINER}/customer/vendors/${VENDOR}/metadata/accessory/14/0`],
  ASSET_ID_15: [`https://${CONTAINER}/customer/vendors/${VENDOR}/metadata/accessory/15/0`],
  ASSET_ID_16: [`https://${CONTAINER}/customer/vendors/${VENDOR}/metadata/accessory/16/0`],
  ASSET_ID_17: [`https://${CONTAINER}/customer/vendors/${VENDOR}/metadata/accessory/17/0`],
};
