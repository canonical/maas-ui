import type {
  ListArchitecturesError,
  ListArchitecturesResponse,
} from "@/app/apiclient";
import { createResolver } from "@/testing/utils";

const mockArchitectures: ListArchitecturesResponse = {
  items: ["amd64/generic", "arm64/generic"],
};

const mockListArchitecturesError: ListArchitecturesError = {
  message: "Unauthorized",
  code: 401,
  kind: "Error",
};

const architecturesResolvers = {
  listArchitectures: createResolver({
    method: "get",
    path: "architectures",
    data: mockArchitectures,
    error: mockListArchitecturesError,
  }),
};

export { architecturesResolvers, mockArchitectures };
