import { RouterProvider, createRouter, createRoute, createRootRoute, Outlet } from '@tanstack/react-router';
import { Toaster } from '@/components/ui/sonner';
import Layout from './components/Layout';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderConfirmation from './pages/OrderConfirmation';
import Account from './pages/Account';
import LimitedEdition from './pages/LimitedEdition';
import FestivalCombos from './pages/FestivalCombos';
import FragranceQuiz from './pages/FragranceQuiz';
import Subscription from './pages/Subscription';
import Admin from './pages/Admin';

const rootRoute = createRootRoute({
  component: () => (
    <>
      <Layout>
        <Outlet />
      </Layout>
      <Toaster theme="dark" position="top-center" />
    </>
  ),
});

const homeRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', component: Home });
const shopRoute = createRoute({ getParentRoute: () => rootRoute, path: '/shop', component: Shop });
const productDetailRoute = createRoute({ getParentRoute: () => rootRoute, path: '/product/$id', component: ProductDetail });
const cartRoute = createRoute({ getParentRoute: () => rootRoute, path: '/cart', component: Cart });
const checkoutRoute = createRoute({ getParentRoute: () => rootRoute, path: '/checkout', component: Checkout });
const orderConfirmationRoute = createRoute({ getParentRoute: () => rootRoute, path: '/order-confirmation/$orderId', component: OrderConfirmation });
const accountRoute = createRoute({ getParentRoute: () => rootRoute, path: '/account', component: Account });
const limitedEditionRoute = createRoute({ getParentRoute: () => rootRoute, path: '/limited-edition', component: LimitedEdition });
const festivalCombosRoute = createRoute({ getParentRoute: () => rootRoute, path: '/festival-combos', component: FestivalCombos });
const quizRoute = createRoute({ getParentRoute: () => rootRoute, path: '/quiz', component: FragranceQuiz });
const subscriptionRoute = createRoute({ getParentRoute: () => rootRoute, path: '/subscription', component: Subscription });
const adminRoute = createRoute({ getParentRoute: () => rootRoute, path: '/admin', component: Admin });

const routeTree = rootRoute.addChildren([
  homeRoute,
  shopRoute,
  productDetailRoute,
  cartRoute,
  checkoutRoute,
  orderConfirmationRoute,
  accountRoute,
  limitedEditionRoute,
  festivalCombosRoute,
  quizRoute,
  subscriptionRoute,
  adminRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
