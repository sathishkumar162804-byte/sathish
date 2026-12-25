import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, RotateCcw } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h5>Online Shopping</h5>
            <Link to="/products?gender=MEN">Men</Link>
            <Link to="/products?gender=WOMEN">Women</Link>
            <Link to="/products?gender=KIDS">Kids</Link>
            <Link to="/products?gender=HOME">Home &amp; Living</Link>
            <Link to="/products?gender=BEAUTY">Beauty</Link>
            <Link to="/products?dealOfDay=true">Deals of the Day</Link>
          </div>
          <div>
            <h5>Customer Policies</h5>
            <Link to="/orders">Track Orders</Link>
            <Link to="/profile">Saved Addresses</Link>
            <Link to="/wishlist">Wishlist</Link>
            <Link to="/cart">Shopping Bag</Link>
          </div>
          <div>
            <h5>Popular Categories</h5>
            <Link to="/products?category=jackets">Denim Jackets &amp; Coats</Link>
            <Link to="/products?category=dresses">Midi &amp; Wrap Dresses</Link>
            <Link to="/products?category=kurtas">Kurtas &amp; Anarkali Sets</Link>
            <Link to="/products?category=sneakers">Minimalist Sneakers</Link>
            <Link to="/products?category=watches">Analog Watches</Link>
          </div>
          <div>
            <div className="footer-promise">
              <ShieldCheck size={34} color="#282c3f" strokeWidth={1.6} />
              <div>
                <strong>100% ORIGINAL</strong> guarantee for all products at vastra.in
              </div>
            </div>
            <div className="footer-promise">
              <RotateCcw size={32} color="#282c3f" strokeWidth={1.6} />
              <div>
                <strong>Return within 14 days</strong> of receiving your order
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>VASTRA Fashion &amp; Lifestyle — Built with Java Spring Boot, REST API, MySQL &amp; React JS</span>
          <span>© 2026 VASTRA Store. Demo e-commerce application.</span>
        </div>
      </div>
    </footer>
  );
}
