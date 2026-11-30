# The Little Box Co. – Custom Shopify Storefront

A custom Shopify gifting storefront that allows customers to create personalised gift boxes by selecting three products from a curated collection.

The project is built on Shopify's Dawn theme using Liquid, Vanilla JavaScript, CSS and Shopify's native Ajax Cart API, without relying on any third-party applications.

## Live Demo

**Storefront:** https://the-little-box-co-wcuacthe.myshopify.com

**Build Your Box:** https://the-little-box-co-wcuacthe.myshopify.com/pages/build-your-box

---

## Project Overview

The Little Box Co. is a personalised gifting platform designed to provide customers with a simple, interactive and seamless shopping experience.

The primary objective of this project is to implement a custom gift box builder where customers can select exactly three products, add them to their cart with a single click, and view them together as one personalised gift box.

The storefront follows a minimal design approach with warm colours, elegant typography and responsive layouts.

## Features

### Custom Storefront

- Custom homepage with hero banner
- Featured product collection
- Custom announcement bar
- Responsive header and navigation
- Custom footer
- Consistent brand colours and typography
- Mobile-friendly design

### Build Your Box

- Interactive product selection interface
- Selection of exactly three products
- Real-time product selection counter
- Dynamic total price calculation
- Product selection and deselection
- Prevention of selecting more than three products
- Single-click addition of all selected products to the cart
- Product availability handling

### Grouped Cart

- Displays selected products as a single personalised gift box
- Supports multiple independent gift boxes
- Supports identical gift boxes without merging them
- Displays individual product prices and combined box total
- Removes an entire gift box with a single click
- Prevents individual quantity modification within gift boxes
- Supports separately purchased products
- Preserves Shopify's native checkout functionality

## Technology Stack

| Technology | Purpose |
|---|---|
| Shopify | E-commerce platform |
| Dawn Theme | Base storefront theme |
| Liquid | Server-side templating |
| HTML5 | Page structure |
| CSS3 | Styling and responsive design |
| Vanilla JavaScript | Interactive functionality |
| Shopify Ajax Cart API | Cart operations |
| Shopify CLI | Local development and deployment |
| Git & GitHub | Version control |

## Project Structure

```text
little-box-co/
│
├── assets/
│   ├── little-box.css
│   ├── build-your-box.js
│   ├── grouped-cart.js
│   └── ...
│
├── sections/
│   ├── custom-hero.liquid
│   ├── little-box-products.liquid
│   ├── little-box-steps.liquid
│   ├── little-box-footer.liquid
│   ├── build-your-box.liquid
│   ├── main-cart-items.liquid
│   ├── main-cart-footer.liquid
│   ├── header-group.json
│   └── footer-group.json
│
├── templates/
│   ├── index.json
│   ├── page.build-your-box.json
│   ├── cart.json
│   └── ...
│
├── config/
├── layout/
├── locales/
├── snippets/
├── .gitignore
└── README.md
```

## Core Implementation

### 1. Product Selection

The Build Your Box page dynamically displays products from a Shopify collection.

JavaScript manages the selected products using a Map data structure, allowing customers to select and deselect products efficiently.

The Add Box to Cart button remains disabled until exactly three products have been selected.

### 2. Single-Click Add to Cart

Once three products are selected, a unique box identifier is generated.

All selected product variants are added to the cart using a single request to Shopify's Ajax Cart API.

```javascript
POST /cart/add.js
```

Each product is associated with private line item properties:

```javascript
properties: {
  "_box_id": boxId,
  "_box_name": "Personalised Gift Box"
}
```

The shared `_box_id` allows products belonging to the same gift box to be identified and grouped together.

### 3. Grouped Cart Rendering

The cart template uses Shopify Liquid to identify products with matching `_box_id` values.

Products belonging to the same gift box are displayed inside a single grouped container.

Each gift box displays:

- Gift box name
- Number of selected products
- Product images
- Product names
- Individual product prices
- Product quantities
- Combined box total
- Remove entire box button

Products without a box identifier continue to use Dawn's native cart rendering.

### 4. Entire-Box Removal

When a customer clicks Remove Entire Box, JavaScript retrieves the latest cart contents using:

```text
GET /cart.js
```

All line items belonging to the selected gift box are identified using their shared `_box_id`.

Their quantities are then set to zero through a single request:

```text
POST /cart/update.js
```

Unique line item keys are used instead of variant IDs to ensure that removing one gift box does not affect other boxes containing the same products.

### 5. Multiple Gift Box Support

Each newly created gift box receives a unique identifier.

This allows customers to:

- Add multiple gift boxes to the same cart
- Create gift boxes containing identical products
- Remove a specific gift box independently
- Purchase individual products alongside gift boxes

## Application Workflow

```mermaid
flowchart TD
    A[Visit Storefront] --> B[Open Build Your Box]
    B --> C[Select Products]
    C --> D{Exactly 3 Products?}
    D -- No --> C
    D -- Yes --> E[Enable Add Box to Cart]
    E --> F[Generate Unique Box ID]
    F --> G[Send Single Cart API Request]
    G --> H[Redirect to Cart]
    H --> I[Group Products Using Box ID]
    I --> J{Customer Action}
    J --> K[Continue Shopping]
    J --> L[Remove Entire Box]
    J --> M[Proceed to Checkout]
    L --> N[Update Cart]
    N --> H
```

## Shopify APIs Used

| Endpoint | Method | Description |
|---|---|---|
| `/cart/add.js` | POST | Add selected products in a single request |
| `/cart.js` | GET | Retrieve current cart contents |
| `/cart/update.js` | POST | Update or remove multiple cart items |

## Local Development Setup

### Prerequisites

Ensure the following tools are installed:

- Node.js
- npm
- Git
- Shopify CLI
- Access to a Shopify development store

### Step 1: Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/the-little-box-co-shopify.git
```

### Step 2: Navigate to the Project Directory

```bash
cd the-little-box-co-shopify
```

### Step 3: Install Shopify CLI

```bash
npm install -g @shopify/cli@latest
```

### Step 4: Start the Development Server

```bash
shopify theme dev --store the-little-box-co-wcuacthe.myshopify.com
```

Authenticate using an authorised Shopify account when prompted.

Open the local preview URL provided by Shopify CLI.

```text
http://127.0.0.1:9292
```

### Step 5: Validate the Theme

```bash
shopify theme check
```

## Shopify Store Configuration

The following Shopify resources are required for the gift box builder:

- A collection with the handle `build-your-box`
- Products assigned to the collection
- A page with the handle `build-your-box`
- The `page.build-your-box` theme template assigned to the page
- Navigation links configured through Shopify Admin
- Cart type configured as Page

Product data, collections, pages and navigation are managed through Shopify Admin and are not included entirely within the theme source code.

## Deployment

The storefront is deployed using Shopify CLI.

To view available themes:

```bash
shopify theme list
```

To deploy changes to an existing theme:

```bash
shopify theme push --theme YOUR_THEME_ID
```

The final custom theme is published on the Shopify development store.

## Testing

The following functionalities were manually tested during development:

| Test Case | Status |
|---|---|
| Homepage rendering | Passed |
| Navigation functionality | Passed |
| Product selection | Passed |
| Product deselection | Passed |
| Three-product selection limit | Passed |
| Dynamic price calculation | Passed |
| Single-click add to cart | Passed |
| Grouped cart rendering | Passed |
| Multiple gift boxes | Passed |
| Identical gift boxes | Passed |
| Entire-box removal | Passed |
| Independent box removal | Passed |
| Individual product handling | Passed |
| Cart total calculation | Passed |
| Mobile responsiveness | Passed |
| Native checkout integration | Passed |
| Published storefront functionality | Passed |

## Technical Decisions

### No Third-Party Applications

The entire gift box functionality is implemented using Shopify's native APIs, Liquid and Vanilla JavaScript.

This avoids additional application dependencies and provides greater control over the storefront experience.

### Unique Gift Box Identifiers

Unique identifiers ensure that each gift box is treated independently, even when multiple boxes contain identical products.

### Native Shopify Checkout

Instead of creating a separate checkout system, the project preserves Shopify's native checkout, inventory management and pricing mechanisms.

### Responsive Design

Custom CSS and media queries ensure that the storefront and gift box builder remain usable across desktop, tablet and mobile devices.

## Known Limitations

- Gift boxes are grouped at the storefront presentation level.
- Shopify internally maintains individual product line items rather than a native bundle product.
- Gift box integrity is enforced through the storefront interface rather than backend-level validation.
- Access to the development storefront may require a storefront password.

## Future Improvements

- Custom gift messages
- Gift wrapping options
- Product recommendations
- Configurable gift box sizes
- Backend-level bundle validation
- Automated testing
- Advanced accessibility improvements

## Acknowledgements

- Shopify
- Shopify Dawn Theme
- Shopify Developer Documentation

## Author

**Abhrajit Chatterjee**

Developed as part of a Shopify Web Development Assignment.
