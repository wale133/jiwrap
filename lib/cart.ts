
export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  minimumOrderQuantity: number;
  quantityIncrement: number;
};

const CART_KEY = 'jiwrap_cart_v1';
const CART_EVENT = 'jiwrap-cart-updated';

export function readCart(): CartItem[] {
  if (typeof window === 'undefined') return [];

  try {
    const value = JSON.parse(
      window.localStorage.getItem(CART_KEY) || '[]'
    );

    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function writeCart(items: CartItem[]) {
  if (typeof window === 'undefined') return;

  window.localStorage.setItem(
    CART_KEY,
    JSON.stringify(items)
  );

  window.dispatchEvent(new Event(CART_EVENT));
}

export function getCartCount() {
  return readCart().reduce(
    (total, item) => total + item.quantity,
    0
  );
}

export function addToCart(item: CartItem) {
  const cart = readCart();

  const existing = cart.find(
    (entry) => entry.productId === item.productId
  );

  if (existing) {
    existing.quantity += item.quantity;
  } else {
    cart.push(item);
  }

  writeCart(cart);
}

export function updateCartQuantity(
  productId: string,
  quantity: number
) {
  const cart = readCart().map((item) => {
    if (item.productId !== productId) return item;

    const minimum = Math.max(
      1,
      item.minimumOrderQuantity || 1
    );

    const increment = Math.max(
      1,
      item.quantityIncrement || 1
    );

    const safeQuantity = Math.max(minimum, quantity);

    const steps = Math.round(
      (safeQuantity - minimum) / increment
    );

    return {
      ...item,
      quantity:
        minimum + Math.max(0, steps) * increment,
    };
  });

  writeCart(cart);
}

export function removeFromCart(productId: string) {
  writeCart(
    readCart().filter(
      (item) => item.productId !== productId
    )
  );
}

export function clearCart() {
  writeCart([]);
}

export function subscribeToCart(
  callback: () => void
) {
  if (typeof window === 'undefined') {
    return () => {};
  }

  window.addEventListener(CART_EVENT, callback);
  window.addEventListener('storage', callback);

  return () => {
    window.removeEventListener(CART_EVENT, callback);
    window.removeEventListener('storage', callback);
  };
}
