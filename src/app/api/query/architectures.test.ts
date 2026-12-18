import { useArchitectures } from "./architectures";

import {
  architecturesResolvers,
  mockArchitectures,
} from "@/testing/resolvers/architectures";
import {
  renderHookWithProviders,
  setupMockServer,
  waitFor,
} from "@/testing/utils";

setupMockServer(architecturesResolvers.listArchitectures.handler());

describe("useArchitectures", () => {
  it("should return architectures data", async () => {
    const { result } = renderHookWithProviders(() => useArchitectures());

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data?.items).toEqual(mockArchitectures.items);
  });
});
