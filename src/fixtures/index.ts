import { test as base, expect } from "@playwright/test";
import { ApiClient } from "../api/ApiClient";

type FrameworkFixtures = {
  api: ApiClient;
};

export const test = base.extend<FrameworkFixtures>({
  api: async ({ request }, use) => {
    await use(new ApiClient(request));
  },
});

export { expect };
