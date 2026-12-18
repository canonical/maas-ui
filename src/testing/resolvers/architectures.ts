import type {
  ListArchitecturesError,
  ListArchitecturesResponse,
} from "@/app/apiclient";
import { architecturesFactory } from "@/testing/factories";
import { createResolver } from "@/testing/utils";

const mockArchitectures: ListArchitecturesResponse =
  architecturesFactory.build();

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
