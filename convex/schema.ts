import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  guests: defineTable({
    firstName: v.string(),
    lastName: v.string(),
    gender: v.string(),
    description: v.string(),
  })
    .index("by_first_name", ["firstName"])
    .index("by_last_name", ["lastName"])
    .searchIndex("search_guests", {
      searchField: "firstName",
    })
    .searchIndex("search_last_name", {
      searchField: "lastName",
    })
    .searchIndex("search_description", {
      searchField: "description",
    }),
  
  visits: defineTable({
    guestId: v.id("guests"),
    visitedAt: v.number(),
    markedBy: v.optional(v.id("users")),
  }).index("by_guest", ["guestId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
