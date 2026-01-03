const mongoose = require('mongoose');

// Schema for storing site-wide editable content
const siteContentSchema = new mongoose.Schema(
  {
    hero: {
      title: {
        type: String,
        default: 'Welcome to House of Drip',
      },
      subtitle: {
        type: String,
        default: 'Discover premium streetwear that defines your style',
      },
      ctaButton: {
        type: String,
        default: 'Shop Now',
      },
      ctaLink: {
        type: String,
        default: '/store',
      },
      backgroundImage: {
        type: String,
        default: null,
      },
    },
    about: {
      title: {
        type: String,
        default: 'About House of Drip',
      },
      description: {
        type: String,
        default: 'We are passionate about bringing you the finest streetwear and urban fashion.',
      },
      mission: {
        type: String,
        default: 'To empower individuals through premium, sustainable streetwear',
      },
      image: {
        type: String,
        default: null,
      },
    },
    footer: {
      companyName: {
        type: String,
        default: 'House of Drip',
      },
      description: {
        type: String,
        default: 'Premium streetwear for those who dare to stand out',
      },
      address: {
        type: String,
        default: '',
      },
      email: {
        type: String,
        default: 'info@houseofdrip.com',
      },
      phone: {
        type: String,
        default: '',
      },
      socialLinks: {
        instagram: {
          type: String,
          default: '',
        },
        twitter: {
          type: String,
          default: '',
        },
        facebook: {
          type: String,
          default: '',
        },
        tiktok: {
          type: String,
          default: '',
        },
      },
    },
    newsletter: {
      heading: {
        type: String,
        default: 'Stay Updated',
      },
      description: {
        type: String,
        default: 'Subscribe to get special offers and updates',
      },
      placeholder: {
        type: String,
        default: 'Enter your email',
      },
      buttonText: {
        type: String,
        default: 'Subscribe',
      },
    },
    seo: {
      metaDescription: {
        type: String,
        default: 'House of Drip - Premium Streetwear',
      },
      keywords: {
        type: [String],
        default: ['streetwear', 'fashion', 'urban'],
      },
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Ensure only one document exists
siteContentSchema.statics.findOrCreate = async function () {
  let doc = await this.findOne({});
  if (!doc) {
    doc = await this.create({});
  }
  return doc;
};

module.exports = mongoose.model('SiteContent', siteContentSchema);
