# Adding a post

Follow the existing Jekyll front matter. Read the post and choose relevant lowercase categories and tags. Categories affect post URLs, so prefer tags when refining the topic of an existing post.

The homepage automatically includes published posts through `_layouts/home.html`. The two oldest dates form the trunk. `assets/js/dates.js` checks categories and tags together in this order, using the first matching group.

- Water and cities — water, cities, climate, urbanism
- Gardens and landscapes — ecology, landscapes, gardening
- Creative work — creativity, art, writing
- Technology — technology, design

A post tagged `water` with category `ecology` joins the water fork. Unmatched posts go to the smaller main branch. If a new topic needs its own fork, update the grouping and layout in `assets/js/dates.js` and this note.

Keep the homepage minimal. Only the linked dates draw the tree. Preserve browser link and visited colors, the narrow centered layout, and curved, shared branches that turn at the screen edges. Check the new date's destination, neighbors, and fit without scrolling on desktop and mobile. Local previews at `/?demo=35` and `/?demo=49` simulate growth.
