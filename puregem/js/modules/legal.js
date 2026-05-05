/**
 * ============================================
 * PURE GEM - Legal Module
 * Privacy Policy, Terms of Service, Contact Form
 * ============================================
 */

// ── Legal Content Data ──
const legalData = {
    privacy: `
        <h1 style="color:#fff; border-bottom:1px solid #333; padding-bottom:15px;">Privacy Policy</h1>
        <p><strong>Effective Date: April 20, 2026</strong></p>
        <p>At PureGems, we are committed to maintaining the trust and confidence of our visitors. This Privacy Policy outlines how we collect, protect, and use your data to comply with global standards (GDPR) and Amazon Associate requirements.</p>
        <h3 style="color:#fff;">1. Data Collection & Cookies</h3>
        <p>We use "cookies" to track your journey from our site to Amazon. This is a technical necessity for our affiliate partnership. These cookies do not store personal names or credit card info; they simply tell Amazon that PureGems referred you.</p>
        <h3 style="color:#fff;">2. Third-Party Links</h3>
        <p>Our website contains links to Amazon. Once you leave our site, we are no longer responsible for the privacy practices of external sites. We encourage you to read the privacy statements of any website that collects personally identifiable information.</p>
        <h3 style="color:#fff;">3. Amazon Advertising Personalization</h3>
        <p>Amazon may use cookies to serve you targeted ads based on your visit to this and other websites. You can manage your ad preferences via your Amazon account settings.</p>
    `,
    terms: `
        <h1 style="color:#fff; border-bottom:1px solid #333; padding-bottom:15px;">Terms of Service</h1>
        <h3 style="color:#fff;">1. Nature of Service</h3>
        <p>PureGems is a curated luxury showcase. We do not sell, stock, or ship any physical products directly. All transactions, payments, and shipping are handled exclusively by Amazon.com or its third-party sellers.</p>
        <h3 style="color:#fff;">2. Pricing and Availability</h3>
        <p>Price and availability of products are accurate at the time of posting but are subject to change. Any price displayed on PureGems is a guide; the final price will always be the one shown on Amazon at the time of purchase.</p>
        <h3 style="color:#fff;">3. Affiliate Relationship</h3>
        <p>By using this site, you acknowledge that PureGems receives a commission for purchases made through our affiliate links. This does not increase the cost for you as a consumer.</p>
        <h3 style="color:#fff;">4. Intellectual Property</h3>
        <p>All brand names and product images are the property of their respective owners. PureGems uses these assets for descriptive and affiliate purposes only.</p>
    `,
    contact: `
        <div style="padding: 10px;">
            <h2 style="color:#d4af37; font-family: 'Times New Roman', serif; font-weight:300; letter-spacing:4px; text-align:center; text-transform:uppercase; margin-bottom:5px;">Inquiries</h2>
            <div style="width: 40px; height: 1px; background: #d4af37; margin: 0 auto 25px;"></div>

            <p style="text-align:center; font-size:12px; color:#777; letter-spacing:2px; margin-bottom:30px; text-transform:uppercase;">Connect with PureGems Concierge</p>

            <form name="contact" method="POST" data-netlify="true" style="display: flex; flex-direction: column; gap: 5px;">
                <input type="hidden" name="form-name" value="contact" />

                <label style="font-size:10px; color:#555; letter-spacing:1px; margin-left:5px;">NAME</label>
                <input type="text" name="name" required style="background:transparent; border:none; border-bottom:1px solid #222; color:#fff; padding:10px; margin-bottom:20px; outline:none; transition:0.3s;" onfocus="this.style.borderBottom='1px solid #d4af37'">

                <label style="font-size:10px; color:#555; letter-spacing:1px; margin-left:5px;">EMAIL</label>
                <input type="email" name="email" required style="background:transparent; border:none; border-bottom:1px solid #222; color:#fff; padding:10px; margin-bottom:20px; outline:none; transition:0.3s;" onfocus="this.style.borderBottom='1px solid #d4af37'">

                <label style="font-size:10px; color:#555; letter-spacing:1px; margin-left:5px;">MESSAGE</label>
                <textarea name="message" rows="3" required style="background:transparent; border:none; border-bottom:1px solid #222; color:#fff; padding:10px; margin-bottom:30px; outline:none; resize:none; transition:0.3s;" onfocus="this.style.borderBottom='1px solid #d4af37'"></textarea>

                <button type="submit" style="background:#d4af37; color:#000; padding:18px; border:none; cursor:pointer; font-weight:bold; letter-spacing:3px; text-transform:uppercase; font-size:12px; transition:0.4s;" onmouseover="this.style.background='#fff'" onmouseout="this.style.background='#d4af37'">
                    Send Inquiry
                </button>
            </form>

            <p style="text-align:center; font-size:10px; color:#333; margin-top:30px; letter-spacing:1px;">We aim to respond within 24 luxury hours.</p>
        </div>
    `
};

// ── Open Legal Modal ──
export function openLegal(type) {
    const modal = document.getElementById('legalModal');
    const content = document.getElementById('legalContent');
    if (!modal || !content) return;

    content.innerHTML = legalData[type] || '';
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

// ── Close Legal Modal ──
export function closeLegal() {
    const modal = document.getElementById('legalModal');
    if (modal) modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// ── Initialize Legal Modal Events ──
export function initLegalModal() {
    const modal = document.getElementById('legalModal');
    if (modal) {
        modal.addEventListener('click', function(event) {
            if (event.target === this) closeLegal();
        });
    }
}
