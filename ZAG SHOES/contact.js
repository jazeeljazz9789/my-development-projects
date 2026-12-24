document.addEventListener('DOMContentLoaded', () => {
    const contactForm = document.getElementById('contactForm');
    const contactStatus = document.getElementById('contactStatus');
    const directWhatsappBtn = document.getElementById('directWhatsappBtn');
    const formWhatsappBtn = document.getElementById('formWhatsappBtn');

    function openWhatsAppChat(text) {
        const storeNumber = (window.SoldOutDB && window.SoldOutDB.whatsappNumber) || '';
        const url = storeNumber
            ? `https://wa.me/${storeNumber}?text=${encodeURIComponent(text)}`
            : `https://wa.me/?text=${encodeURIComponent(text)}`;
        window.open(url, '_blank', 'noopener,noreferrer');
    }

    function showStatus(message, isError = false) {
        if (!contactStatus) return;
        contactStatus.textContent = message;
        contactStatus.classList.toggle('is-error', isError);
        contactStatus.hidden = false;
    }

    function readFormValues() {
        return {
            name: document.getElementById('contactName')?.value.trim() || '',
            phone: document.getElementById('contactPhone')?.value.trim() || '',
            email: document.getElementById('contactEmail')?.value.trim() || '',
            topic: document.getElementById('contactTopic')?.value || 'General Inquiry',
            message: document.getElementById('contactMessage')?.value.trim() || '',
        };
    }

    directWhatsappBtn?.addEventListener('click', () => {
        openWhatsAppChat('Hello SOLD OUT! I have a question regarding footwear / sizing.');
    });

    formWhatsappBtn?.addEventListener('click', () => {
        const values = readFormValues();
        if (!values.name && !values.message) {
            showStatus('Please enter your name or message before opening WhatsApp.', true);
            return;
        }
        const lines = [
            `Hello SOLD OUT! (${values.topic})`,
            '',
            values.name ? `Name: ${values.name}` : null,
            values.phone ? `Phone: ${values.phone}` : null,
            values.email ? `Email: ${values.email}` : null,
            values.message ? `Message: ${values.message}` : null,
        ].filter(Boolean).join('\n');
        openWhatsAppChat(lines);
    });

    contactForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        const values = readFormValues();

        if (!values.name || !values.phone || !values.message) {
            showStatus('Please fill in your full name, phone number, and message.', true);
            return;
        }

        try {
            const existing = JSON.parse(localStorage.getItem('soldOutInquiries') || '[]');
            const list = Array.isArray(existing) ? existing : [];
            list.unshift({
                ...values,
                createdAt: new Date().toISOString(),
            });
            localStorage.setItem('soldOutInquiries', JSON.stringify(list));
        } catch {
            // Ignore localStorage quota failures
        }

        contactForm.reset();
        showStatus(`Thanks ${values.name}! Your inquiry has been received. Our team will get back to you shortly.`);
    });
});
