import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { api } from "./_generated/api";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const guests = await ctx.db.query("guests").order("asc").collect();
    
    // Get visit status for each guest
    const guestsWithVisits = await Promise.all(
      guests.map(async (guest) => {
        const visit = await ctx.db
          .query("visits")
          .withIndex("by_guest", (q) => q.eq("guestId", guest._id))
          .first();
        
        return {
          ...guest,
          visited: !!visit,
          visitedAt: visit?.visitedAt,
        };
      })
    );
    
    return guestsWithVisits;
  },
});

export const search = query({
  args: { query: v.string() },
  handler: async (ctx, args) => {
    if (!args.query.trim()) {
      const guests = await ctx.db.query("guests").order("asc").collect();
      
      // Get visit status for each guest
      const guestsWithVisits = await Promise.all(
        guests.map(async (guest) => {
          const visit = await ctx.db
            .query("visits")
            .withIndex("by_guest", (q) => q.eq("guestId", guest._id))
            .first();
          
          return {
            ...guest,
            visited: !!visit,
            visitedAt: visit?.visitedAt,
          };
        })
      );
      
      return guestsWithVisits;
    }
    
    const searchTerm = args.query.toLowerCase();
    
    // Search across multiple fields
    const [firstNameResults, lastNameResults, descriptionResults] = await Promise.all([
      ctx.db
        .query("guests")
        .withSearchIndex("search_guests", (q) => q.search("firstName", searchTerm))
        .collect(),
      ctx.db
        .query("guests")
        .withSearchIndex("search_last_name", (q) => q.search("lastName", searchTerm))
        .collect(),
      ctx.db
        .query("guests")
        .withSearchIndex("search_description", (q) => q.search("description", searchTerm))
        .collect(),
    ]);
    
    // Also do a manual filter for gender and exact matches
    const allGuests = await ctx.db.query("guests").collect();
    const manualMatches = allGuests.filter((guest) => {
      const fullName = `${guest.firstName} ${guest.lastName}`.toLowerCase();
      const gender = guest.gender.toLowerCase();
      const description = guest.description.toLowerCase();
      
      return (
        fullName.includes(searchTerm) ||
        gender.includes(searchTerm) ||
        description.includes(searchTerm)
      );
    });
    
    // Combine and deduplicate results
    const allResults = [...firstNameResults, ...lastNameResults, ...descriptionResults, ...manualMatches];
    const uniqueResults = Array.from(
      new Map(allResults.map((guest) => [guest._id, guest])).values()
    );
    
    // Get visit status for each guest
    const guestsWithVisits = await Promise.all(
      uniqueResults.map(async (guest) => {
        const visit = await ctx.db
          .query("visits")
          .withIndex("by_guest", (q) => q.eq("guestId", guest._id))
          .first();
        
        return {
          ...guest,
          visited: !!visit,
          visitedAt: visit?.visitedAt,
        };
      })
    );
    
    return guestsWithVisits;
  },
});

export const create = mutation({
  args: {
    firstName: v.string(),
    lastName: v.string(),
    gender: v.string(),
    description: v.string(),
  },
  handler: async (ctx, args) => {
    await getAuthUserId(ctx);
    
    return await ctx.db.insert("guests", {
      firstName: args.firstName.trim(),
      lastName: args.lastName.trim(),
      gender: args.gender,
      description: args.description.trim(),
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("guests"),
    firstName: v.string(),
    lastName: v.string(),
    gender: v.string(),
    description: v.string(),
  },
  handler: async (ctx, args) => {
    await getAuthUserId(ctx);
    
    await ctx.db.patch(args.id, {
      firstName: args.firstName.trim(),
      lastName: args.lastName.trim(),
      gender: args.gender,
      description: args.description.trim(),
    });
  },
});

export const remove = mutation({
  args: { id: v.id("guests") },
  handler: async (ctx, args) => {
    await getAuthUserId(ctx);
    
    // Also remove any visits for this guest
    const visits = await ctx.db
      .query("visits")
      .withIndex("by_guest", (q) => q.eq("guestId", args.id))
      .collect();
    
    for (const visit of visits) {
      await ctx.db.delete(visit._id);
    }
    
    await ctx.db.delete(args.id);
  },
});

export const markVisited = mutation({
  args: { guestId: v.id("guests") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    
    // Check if already visited
    const existingVisit = await ctx.db
      .query("visits")
      .withIndex("by_guest", (q) => q.eq("guestId", args.guestId))
      .first();
    
    if (existingVisit) {
      throw new Error("Guest is already marked as visited");
    }
    
    await ctx.db.insert("visits", {
      guestId: args.guestId,
      visitedAt: Date.now(),
      markedBy: userId || undefined,
    });
  },
});

export const unmarkVisited = mutation({
  args: { guestId: v.id("guests") },
  handler: async (ctx, args) => {
    await getAuthUserId(ctx);
    
    const visit = await ctx.db
      .query("visits")
      .withIndex("by_guest", (q) => q.eq("guestId", args.guestId))
      .first();
    
    if (visit) {
      await ctx.db.delete(visit._id);
    }
  },
});
