import { Linking } from "react-native";

import { getLinks } from "./api.gen";

/** Opens a public page of the site (no account and no plan needed). Throws when it cannot be opened. */
export async function openSitePage(page: "termsUrl" | "supportUrl"): Promise<void> {
  const links = await getLinks();
  // Until the site is published with the new addresses the answer carries only the policy: the path comes from it.
  const fallback = links.privacyUrl.replace(/\/privacidade$/, page === "termsUrl" ? "/termos" : "/suporte");
  await Linking.openURL(links[page] || fallback);
}
