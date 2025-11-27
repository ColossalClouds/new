# Assignment 3 Integration Plan
```
// Lesson 10.1: Planning for Contentful integration with categories
// .md is a markdown file, Markdown files let your write text that's easy to read in plain text form
// but also easy to convert into alternative formats (liek HTML, pdf, Word etc...)
// Developers and technical writer use .md file to:
   -- Document codebases and projects
   -- Write guides, reports and wiki's
   -- Create documentation that looks clean in raw and rendered format
```

## CMS Choice: Contentful
- **Justification**:
  - **Scalabilty**: Robust API with CDN caching for high traffic
  - **Flexibility**: Content modeling for posts and categories
  - **Ease of Use**: Managed service, no server setup
  - **Cost**: Free tier is sufficient for both Assignment 2 and Assignment 3

## API Integration Strategy
- **Endpoints**:
  - GET `/api/categories?category=Tech`: Filter posts by category
  - POST `/api/posts/`: Create posts with category
- **Implementation**:
  - Use `getServerSideProps` in `pages/index.js`, `pages/blog/index.js` for post listings.
  - Use `CONTENTFUL_MANAGEMENT_TOKEN` for POST requests
- **Modular Patters**
  - `CategoryContext.js`: Centralized category state, reusable
  - `Postform.js`: Support category selection for posts
  - Reusable `Header.js`, `NavBar.js`, `Sidebar.js`, `Footer.js`

## Assignment Application
- **Pattern**: Category filtering mirrors product filtering (ex. by brand)
- **Plan**: Use Contentful for "Product" content type, `getServerSideProps` for listing and API routes for filtering


```
// Lesson 10.2 - Added Component Hierarchy
```
- **Structure**:
  - `Layout.js`: Wraps pages with `Header`, `Navbar`, `Sidebar`, `Footer`
  - `PostFilter.js`: Category filtering UI, reusable across pages
  - `PostList.js`: Displays posts, reusable in `/` and `/categories/[category]`
  - `PostForm.js`: Post creation with category selection
- **Benefits**: Maintainable, reusable components reduce duplication

## Routing Summary
- **Routes**:
  - **`/categories/[category]`**: Dynamic route for category pages (ex: `/categories/Tech`)
  - `/`: Home with `PostForm`, `PostList`, `PostFilter`
  - `/blog`: Blog listing with pagination
  - `/blog/post/[id]`: Specific Post Details

## Challenges and Solutions
- **Challenge**: Managing category-based filtering
  - **Solution**: Use `fields.category` in Contentful API queries
- **Challenge**: Ensuring API Performance
  - **Solution**: Implement pagination (`limit`, `skip`), research caching
- **Challenge** Maintaining consistent Layout
  - **Solution**: Use `Layout.js` in `pages/_app.js` clean up any existing redundancies for uniform structure


## Conclusion
Contentful's API and using modular components (`Layout.js`, `PostFilter.js`) ensure scalable design 
adaptable to a product showcase.