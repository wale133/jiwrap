'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Truck,
  MessageCircle,
  ShoppingCart,
} from 'lucide-react';

import { createClient } from '@/lib/supabase/client';
import { addToCart } from '@/lib/cart';
import styles from './product.module.css';

type Product = {
  id: string;
  name: string;
  slug: string;
  category_id: string;
  price: number;
  sale_price: number | null;
  short_description: string | null;
  full_description: string | null;
  status: string;
  minimum_order_quantity: number;
  quantity_increment: number;
};

type ProductImage = {
  id: string;
  image_url: string;
  alt_text: string | null;
  is_primary: boolean;
  sort_order: number;
};

type Category = {
  id: string;
  name: string;
};

const WHATSAPP_NUMBER = '2348167244260';

const formatPrice = (price: number) =>
  `₦${price.toLocaleString('en-NG')}`;

export default function ProductDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [images, setImages] = useState<ProductImage[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadProduct() {
      const supabase = createClient();

      try {
        setLoading(true);
        setError('');

        const { data: productData, error: productError } =
          await supabase
            .from('products')
            .select(
              'id, name, slug, category_id, price, sale_price, short_description, full_description, status, minimum_order_quantity, quantity_increment'
            )
            .eq('slug', slug)
            .eq('status', 'published')
            .maybeSingle();

        if (productError) throw productError;

        if (!productData) {
          if (mounted) {
            setError('This product could not be found.');
          }
          return;
        }

        const { data: imageData, error: imageError } =
          await supabase
            .from('product_images')
            .select(
              'id, image_url, alt_text, is_primary, sort_order'
            )
            .eq('product_id', productData.id)
            .order('is_primary', { ascending: false })
            .order('sort_order', { ascending: true });

        if (imageError) throw imageError;

        const { data: categoryData, error: categoryError } =
          await supabase
            .from('categories')
            .select('id, name')
            .eq('id', productData.category_id)
            .maybeSingle();

        if (categoryError) throw categoryError;

        if (mounted) {
          const loadedProduct = {
            ...productData,
            minimum_order_quantity: Math.max(
              1,
              Number(productData.minimum_order_quantity || 1)
            ),
            quantity_increment: Math.max(
              1,
              Number(productData.quantity_increment || 1)
            ),
          };

          setProduct(loadedProduct);
          setImages(imageData || []);
          setCategory(categoryData);
          setSelectedImage(0);
          setQuantity(loadedProduct.minimum_order_quantity);
        }
      } catch (err) {
        console.error('Product loading error:', err);

        if (mounted) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load this product.'
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    if (slug) loadProduct();

    return () => {
      mounted = false;
    };
  }, [slug]);

  const displayPrice = product
    ? Number(product.sale_price ?? product.price)
    : 0;

  const minimumQuantity =
    product?.minimum_order_quantity || 1;

  const quantityIncrement =
    product?.quantity_increment || 1;

  const decreaseQuantity = () => {
    setQuantity((current) =>
      Math.max(
        minimumQuantity,
        current - quantityIncrement
      )
    );
  };

  const increaseQuantity = () => {
    setQuantity((current) => current + quantityIncrement);
  };

  const handleAddToCart = () => {
    if (!product) return;

    addToCart({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: images[0]?.image_url || '',
      price: displayPrice,
      quantity,
      minimumOrderQuantity: minimumQuantity,
      quantityIncrement,
    });

    setAdded(true);

    window.setTimeout(() => {
      setAdded(false);
    }, 2500);
  };

  const whatsappMessage = product
    ? `Hello Jiwrap, I would like to place an order.

Product: ${product.name}
Quantity: ${quantity}
Price per item: ${formatPrice(displayPrice)}
Estimated total: ${formatPrice(displayPrice * quantity)}

Please guide me on the next steps.`
    : '';

  const whatsappLink =
    `https://wa.me/${WHATSAPP_NUMBER}?text=` +
    encodeURIComponent(whatsappMessage);

  const previousImage = () => {
    setSelectedImage((current) =>
      current === 0 ? images.length - 1 : current - 1
    );
  };

  const nextImage = () => {
    setSelectedImage((current) =>
      (current + 1) % images.length
    );
  };

  if (loading) {
    return (
      <main className={styles.statePage}>
        <div className={styles.loader} />
        <p>Loading product...</p>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className={styles.statePage}>
        <h1>Product unavailable</h1>
        <p>{error || 'This product could not be found.'}</p>
        <button
          className={styles.primaryButton}
          onClick={() => router.push('/')}
        >
          <ArrowLeft size={17} />
          Return to shop
        </button>
      </main>
    );
  }

  const currentImage = images[selectedImage];

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <button
            className={styles.backButton}
            onClick={() => router.push('/')}
          >
            <ArrowLeft size={17} />
            <span>Back to shop</span>
          </button>

          <a href="/" className={styles.logoLink}>
            <img src="/jiwrap-logo.png" alt="Jiwrap" />
          </a>

          <a
            href="/cart"
            className={styles.headerLabel}
            style={{ textDecoration: 'none' }}
          >
            View cart
          </a>
        </div>
      </header>

      <div className={styles.container}>
        <nav className={styles.breadcrumb}>
          <a href="/">Home</a>
          <span>/</span>
          <span>{category?.name || 'Products'}</span>
          <span>/</span>
          <strong>{product.name}</strong>
        </nav>

        <div className={styles.productLayout}>
          <section className={styles.gallery}>
            <div className={styles.mainImage}>
              {currentImage ? (
                <img
                  src={currentImage.image_url}
                  alt={currentImage.alt_text || product.name}
                />
              ) : (
                <div className={styles.noImage}>
                  <span>No product image available</span>
                </div>
              )}

              {images.length > 1 && (
                <>
                  <button
                    className={`${styles.galleryArrow} ${styles.previous}`}
                    onClick={previousImage}
                    aria-label="Previous image"
                  >
                    <ChevronLeft size={22} />
                  </button>

                  <button
                    className={`${styles.galleryArrow} ${styles.next}`}
                    onClick={nextImage}
                    aria-label="Next image"
                  >
                    <ChevronRight size={22} />
                  </button>

                  <span className={styles.imageCounter}>
                    {selectedImage + 1} / {images.length}
                  </span>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className={styles.thumbnails}>
                {images.map((image, index) => (
                  <button
                    key={image.id}
                    onClick={() => setSelectedImage(index)}
                    className={
                      selectedImage === index
                        ? styles.thumbnailActive
                        : styles.thumbnail
                    }
                    aria-label={`View image ${index + 1}`}
                  >
                    <img
                      src={image.image_url}
                      alt={image.alt_text || product.name}
                    />
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className={styles.details}>
            <span className={styles.categoryLabel}>
              {category?.name || 'Jiwrap collection'}
            </span>

            <h1>{product.name}</h1>

            {product.short_description && (
              <p className={styles.shortDescription}>
                {product.short_description}
              </p>
            )}

            <div className={styles.priceSection}>
              <span className={styles.priceCaption}>Price</span>

              <div className={styles.priceLine}>
                <strong>{formatPrice(displayPrice)}</strong>

                {product.sale_price !== null &&
                  Number(product.sale_price) <
                    Number(product.price) && (
                    <del>
                      {formatPrice(Number(product.price))}
                    </del>
                  )}
              </div>

              <p>
                Final pricing may depend on your custom requirements.
              </p>
            </div>

            <div className={styles.quantitySection}>
              <label>Quantity</label>

              <div className={styles.quantityControl}>
                <button
                  onClick={decreaseQuantity}
                  disabled={quantity <= minimumQuantity}
                  aria-label="Decrease quantity"
                >
                  <Minus size={16} />
                </button>

                <span>{quantity}</span>

                <button
                  onClick={increaseQuantity}
                  aria-label="Increase quantity"
                >
                  <Plus size={16} />
                </button>
              </div>

              <p
                style={{
                  marginTop: '9px',
                  fontSize: '11px',
                  color: '#77716D',
                }}
              >
                Minimum order: {minimumQuantity}
                {' · '}
                Quantity increment: {quantityIncrement}
              </p>
            </div>

            <div className={styles.totalBox}>
              <span>Estimated total</span>
              <strong>
                {formatPrice(displayPrice * quantity)}
              </strong>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              className={styles.orderButton}
              style={{
                border: 0,
                cursor: 'pointer',
                background: added ? '#25252A' : '#F15A24',
              }}
            >
              {added ? <Check size={19} /> : <ShoppingCart size={19} />}
              {added ? 'Added to Cart' : 'Add to Cart'}
              <ArrowRight size={18} />
            </button>

            <a
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
              className={styles.orderButton}
            >
              <MessageCircle size={19} />
              Order on WhatsApp
              <ArrowRight size={18} />
            </a>

            <div className={styles.serviceNotes}>
              <div>
                <Truck size={19} />
                <p>
                  Delivery arrangements and timelines will be confirmed
                  when you place your order.
                </p>
              </div>

              <div>
                <Check size={19} />
                <p>
                  Speak with Jiwrap directly about customisation and
                  order requirements.
                </p>
              </div>
            </div>
          </section>
        </div>

        {product.full_description && (
          <section className={styles.description}>
            <span className={styles.categoryLabel}>
              PRODUCT INFORMATION
            </span>
            <h2>Product description</h2>
            <p>{product.full_description}</p>
          </section>
        )}
      </div>

      <footer className={styles.footer}>
        <p>
          © {new Date().getFullYear()} Jiwrap. All rights reserved.
        </p>
        <a href="/">Back to shop</a>
      </footer>
    </main>
  );
}