import { Content } from "spacepress/app";

// WordPress's login block knows the current sign-out address: one with a fresh nonce in
// `sf dev`, and Spacefast's own route on a published Space. So one click signs out, with
// no "Do you really want to log out?" page in between.
export function SignOut() {
  return <Content value={'<!-- wp:loginout {"redirectToCurrent":true} /-->'} />;
}
