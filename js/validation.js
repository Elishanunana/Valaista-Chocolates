// Form Validation Module
class FormValidator {
    constructor() {
        this.forms = {
            contact: document.getElementById('contact-form'),
            // Add other forms as needed
        };
        
        this.initializeValidation();
    }

    initializeValidation() {
        // Initialize contact form validation
        if (this.forms.contact) {
            this.forms.contact.addEventListener('submit', (e) => this.validateContactForm(e));
        }

        // Add input event listeners for real-time validation
        document.querySelectorAll('input, textarea').forEach(input => {
            input.addEventListener('input', (e) => this.validateField(e.target));
        });
    }

    validateField(field) {
        const value = field.value.trim();
        let isValid = true;
        let errorMessage = '';

        // Remove existing error messages
        this.removeErrorMessage(field);

        // Validate based on field type
        switch (field.type) {
            case 'email':
                const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailPattern.test(value)) {
                    isValid = false;
                    errorMessage = 'Please enter a valid email address';
                }
                break;

            case 'text':
                if (value.length < 2) {
                    isValid = false;
                    errorMessage = 'This field must be at least 2 characters long';
                }
                break;

            case 'textarea':
                if (value.length < 10) {
                    isValid = false;
                    errorMessage = 'Please enter a message with at least 10 characters';
                }
                break;

            default:
                if (field.required && value === '') {
                    isValid = false;
                    errorMessage = 'This field is required';
                }
                break;
        }

        if (!isValid) {
            this.showErrorMessage(field, errorMessage);
        }

        return isValid;
    }

    validateContactForm(e) {
        e.preventDefault();
        
        const form = e.target;
        const fields = form.querySelectorAll('input, textarea');
        
        // Validate all fields
        let isFormValid = true;
        fields.forEach(field => {
            const isValid = this.validateField(field);
            if (!isValid) {
                isFormValid = false;
            }
        });

        // If all validations pass
        if (isFormValid) {
            // You can integrate this with your auth.js or directly submit
            this.submitForm(form);
        }
    }

    showErrorMessage(field, message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        field.classList.add('error');
        field.parentNode.appendChild(errorDiv);
    }

    removeErrorMessage(field) {
        const existingError = field.parentNode.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }
        field.classList.remove('error');
    }

    async submitForm(form) {
        try {
            // You can integrate this with your cart.js or payment.js if needed
            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());

            // Example API call (replace with your actual endpoint)
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                // Success message
                alert('Message sent successfully!');
                form.reset();
            } else {
                throw new Error('Failed to send message');
            }
        } catch (error) {
            console.error('Form submission error:', error);
            alert('There was an error sending your message. Please try again.');
        }
    }
}

// Initialize form validation when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.formValidator = new FormValidator();
});