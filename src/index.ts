import ConnectButton from "./components/ConnectButton";
import Core from "./core";
// import connectors from "./core/connectors";
import * as utils from "./helpers/utils";
import * as types from "./helpers/types";
import * as ocean from "./core/ocean";
import * as box from "./core/3box";

export default {
  Button: ConnectButton,
  Core,
  // ...connectors,
  ...utils,
  ...types,
  OceanUtils: {
    ...ocean
  },
  BoxUtils: {
    ...box
  }
};
