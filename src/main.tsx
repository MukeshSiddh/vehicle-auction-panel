import React from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import AuctionsPage from './pages/AuctionsPage';
import AuctionDetailPage from './pages/AuctionDetailPage';
import RootRoute from './pages/RootRoute';
import AppLayout from './layouts/AppLayout';
import AuthLayout from './layouts/AuthLayout';
import DashboardPage from './pages/DashboardPage';
import SignInPage from './pages/SignInPage';
import SignUpPage from './pages/SignUpPage';
import StartAuctionPage from './pages/StartAuctionPage';
import MyAuctionsPage from './pages/MyAuctionsPage';
import MyBidsPage from './pages/MyBidsPage';
import BiddersPage from './pages/BiddersPage';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './state/auth';

const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [
      { path: '/auth/sign-in', element: <SignInPage /> },
      { path: '/auth/sign-up', element: <SignUpPage /> }
    ]
  },
  {
    element: <ProtectedRoute><AppLayout /></ProtectedRoute>,
    children: [
      { path: '/', element: <DashboardPage /> },
      { path: '/auctions', element: <AuctionsPage /> },
      { path: '/auctions/:id', element: <AuctionDetailPage /> },
      { path: '/auctions/:id/bidders', element: <BiddersPage /> },
      { path: '/sell/new', element: <StartAuctionPage /> },
      { path: '/my/auctions', element: <MyAuctionsPage /> },
      { path: '/my/bids', element: <MyBidsPage /> }
    ]
  }
]);

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </React.StrictMode>
);


