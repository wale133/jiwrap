'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  MessageCircle,
} from 'lucide-react';

import {
  CartItem,
  readCart,
  updateCartQuantity,
  removeFromCart,
  clearCart,
  subscribeToCart,
} from '@/lib/cart';

import styles from './cart.module.css';

const WHATSAPP_NUMBER = '2348167244260';

const formatPrice = (price: number) =>
  `₦${price.toLocaleString('en-NG')}`;

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const refreshCart = () => {
      setItems(readCart());
    };

    refreshCart();

    return subscribeToCart(refreshCart);
  }, []);

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const totalItems = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const checkoutMessage = `Hello Jiwrap, I would like to place an order.

${items
  .map(
    (item, index) =>
      `${index + 1}. ${item.name}
Quantity: ${item.quantity}
Price per item: ${formatPrice(item.price)}
Total: ${formatPrice(item.price * item.quantity)}`
  )
  .join('\n\n')}

------------------------
Total items: ${totalItems}
Estimated subtotal: ${formatPrice(subtotal)}

Please guide me on payment and delivery.`;

  const checkoutLink =
    `https://wa.me/${WHATSAPP_NUMBER}?text=` +
    encodeURIComponent(checkoutMessage);

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href="/" className={styles.backLink}>
            <ArrowLeft size={17} />
            Continue shopping
          </Link>

          <Link href="/" className={styles.logo}>
            <img src="/jiwrap-logo.png" alt="Jiwrap" />
          </Link>

          <span className={styles.headerLabel}>
            Shopping cart
          </span>
        </div>
      </header>

      <section className={styles.container}>
        <div className={styles.heading}>
          <span className={styles.kicker}>YOUR SELECTION</span>

          <h1>Your shopping cart.</h1>

          <p>
            Review your products and quantities before placing your order.
          </p>
        </div>

        {items.length === 0 ? (
          <div className={styles.empty}>
            <ShoppingBag size={42} strokeWidth={1.3} />

            <h2>Your cart is empty</h2>

            <p>
              You haven't added any products to your cart yet.
            </p>

            <Link href="/" className={styles.continueButton}>
              Explore products
              <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <div className={styles.layout}>
            <section className={styles.items}>
              <div className={styles.itemsHeading}>
                <strong>
                  Your products ({items.length})
                </strong>

                <button onClick={clearCart}>
                  Clear cart
                </button>
              </div>

              {items.map((item) => (
                <article
                  className={styles.item}
                  key={item.productId}
                >
                  <Link
                    href={`/products/${item.slug}`}
                    className={styles.image}
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                      />
                    ) : (
                      <ShoppingBag size={30} />
                    )}
                  </Link>

                  <div className={styles.itemDetails}>
                    <Link
                      href={`/products/${item.slug}`}
                      className={styles.itemName}
                    >
                      {item.name}
                    </Link>

                    <span className={styles.unitPrice}>
                      {formatPrice(item.price)} per item
                    </span>

                    <span className={styles.minimum}>
                      Minimum: {item.minimumOrderQuantity}
                      {' · '}
                      Increment: {item.quantityIncrement}
                    </span>

                    <div className={styles.controls}>
                      <div className={styles.quantityControl}>
                        <button
                          onClick={() =>
                            updateCartQuantity(
                              item.productId,
                              item.quantity -
                                item.quantityIncrement
                            )
                          }
                          disabled={
                            item.quantity <=
                            item.minimumOrderQuantity
                          }
                          aria-label="Decrease quantity"
                        >
                          <Minus size={14} />
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          onClick={() =>
                            updateCartQuantity(
                              item.productId,
                              item.quantity +
                                item.quantityIncrement
                            )
                          }
                          aria-label="Increase quantity"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <button
                        className={styles.removeButton}
                        onClick={() =>
                          removeFromCart(item.productId)
                        }
                      >
                        <Trash2 size={14} />
                        Remove
                      </button>
                    </div>
                  </div>

                  <strong className={styles.itemTotal}>
                    {formatPrice(item.price * item.quantity)}
                  </strong>
                </article>
              ))}
            </section>

            <aside className={styles.summary}>
              <h2>Order summary</h2>

              <div className={styles.summaryLine}>
                <span>Total items</span>
                <strong>{totalItems}</strong>
              </div>

              <div className={styles.summaryLine}>
                <span>Subtotal</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>

              <p className={styles.deliveryNote}>
                Delivery fees and final customisation costs will be
                confirmed when you place your order.
              </p>

              <div className={styles.grandTotal}>
                <span>Estimated total</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>

              <a
                href={checkoutLink}
                target="_blank"
                rel="noreferrer"
                className={styles.checkoutButton}
              >
                <MessageCircle size={19} />
                Checkout on WhatsApp
                <ArrowRight size={18} />
              </a>

              <Link
                href="/"
                className={styles.continueLink}
              >
                Continue shopping
              </Link>
            </aside>
          </div>
        )}
      </section>

      <footer className={styles.footer}>
        © {new Date().getFullYear()} Jiwrap. All rights reserved.
      </footer>
    </main>
  );
}