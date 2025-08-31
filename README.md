# RitzB2BCommerce

RitzB2BCommerce is a B2B e-commerce platform for Ritz Clothing that transforms their current informational website into an interactive business portal. The platform enables bulk ordering, custom branding, and seamless supplier-buyer communication.

## Overview

### Architecture and Technologies

RitzB2BCommerce is built using a modern technology stack with a clear separation between the frontend and backend:

- **Frontend**:
  - **ReactJS**: A JavaScript library for building user interfaces
  - **Vite**: A build tool for fast and efficient development
  - **Tailwind CSS**: A utility-first CSS framework
  - **shadcn-ui**: A component library integrated for ease of use
  - **React Router**: For client-side routing
  - **Axios**: For handling API requests
  - **Port**: The frontend runs on port 5173
  - **File Structure**:
    - `client/`: The root folder for frontend code
    - `client/src/pages/`: Page components
    - `client/src/components/`: Reusable UI components
    - `client/src/api/`: API request definitions
  
- **Backend**:
  - **Express**: A node.js web application framework for creating REST APIs
  - **MongoDB**: A NoSQL database for storing and retrieving data
  - **Mongoose**: An ODM for MongoDB to model the application data
  - **JWT**: For token-based authentication
  - **Port**: The backend runs on port 3000
  - **File Structure**:
    - `server/`: The root folder for backend code
    - `server/routes/`: API route definitions
    - `server/models/`: Mongoose models
    - `server/services/`: Business logic and services
    - `server/utils/`: Utility functions

### Project Structure

The project is organized into two main parts:
1. **Frontend**: Located in the `client/` folder
2. **Backend**: Located in the `server/` folder

A proxy configuration ensures that all frontend requests to the backend start with `/api/`.

## Features

RitzB2BCommerce offers a comprehensive range of functionalities:

1. **Business Registration & Onboarding**:
   - Professional homepage with registration for business partners
   - Guided tour for new users

2. **Product Discovery & Catalog Browsing**:
   - Grid layout with high-quality images and detailed filters
   - Sorting options and search bar with auto-suggestions

3. **Interactive Product Display**:
   - Zoomable images, 360-degree view, and detailed specifications

4. **Logo Upload & Custom Branding**:
   - Real-time logo preview and customization options

5. **Inquiry-Based Ordering System**:
   - Request quotes for customized products
   - Automated and manual quote handling

6. **Real-Time Communication System**:
   - Chat widget, message threading, and file sharing

7. **Wishlist & Favorites Management**:
   - Wishlist page with bulk actions and notifications

8. **Order Management & History**:
   - Dashboard for active, confirmed, and completed orders
   - Detailed order pages with tracking and reorder functionalities

9. **Review & Rating System**:
   - Post-delivery reviews, product ratings, and supplier ratings

10. **Admin Portal**:
    - Product management, customer management, and order fulfillment tracking
    - Quote management and review alerts

## Getting Started

### Requirements

Ensure you have the following technologies/setup installed on your computer:
- Node.js (>=14.x)
- npm (>=6.x)
- MongoDB

### Quickstart

1. **Clone the repository**:
   ```sh
   git clone <repository_url>
   cd RitzB2BCommerce
   ```

2. **Install dependencies**:
   ```sh
   npm install
   ```

3. **Start the project**:
   ```sh
   npm run start
   ```

   This command will start both the frontend and backend servers concurrently.

4. **Access the application**:
   - Frontend: [http://localhost:5173](http://localhost:5173)
   - Backend: [http://localhost:3000](http://localhost:3000)

Make sure MongoDB is running and properly configured according to the settings in `.env` in the `server/` folder.

### License

```
© 2024 Ritz Clothing. All rights reserved.
```