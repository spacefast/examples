import * as React from "react";
import { createClient } from "spacepress/client";
import { createHooks, setClient } from "spacepress/react";
import { SCHEMA } from "../sp/_generated/client/schema";
import type { Actions, Collections } from "../sp/_generated/client/types";

export type AppProps = {
  user: { id: number; role: string; name: string } | null;
  loginUrl: string;
};

// With no URL override, SpacePress uses this site's REST root and WordPress session.
export const client = createClient<{
  actions: Pick<Actions, keyof Actions>;
  collections: Pick<Collections, keyof Collections>;
}>(SCHEMA);
setClient(client);
export const { useLive, useMutation } = createHooks(React);
