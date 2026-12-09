import mongoose, {
  Schema,
  Document,
  Model,
  Types,
} from "mongoose";

export interface IProduct extends Document {
  name: string;
  slug: string;
  description: string;

  category: Types.ObjectId;

  price: number;
  compareAtPrice?: number;

  images: string[];

  sizes: string[];
  colors: string[];

  sku: string;

  stock: number;
  lowStockThreshold: number;

  status:
    | "active"
    | "draft"
    | "out_of_stock";

  // Product sections
  featured: boolean;
  newArrival: boolean;
  trending: boolean;
  sale: boolean;

  // Optional product page content
  setIncludes?: string[];
  fabric?: string;
  care?: string;
  sizeFit?: string;
  highlights?: { title: string; text: string }[];
  stylingNote?: string;
  occasions?: string[];
  detailImageIndex?: number;
  stylingImageIndex?: number;

  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    compareAtPrice: {
      type: Number,
      min: 0,
    },

    images: {
      type: [String],
      default: [],
    },

    sizes: {
      type: [String],
      default: [],
    },

    colors: {
      type: [String],
      default: [],
    },

    sku: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },

    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },

    lowStockThreshold: {
      type: Number,
      required: true,
      default: 5,
      min: 0,
    },

    status: {
      type: String,
      enum: [
        "active",
        "draft",
        "out_of_stock",
      ],
      default: "draft",
      required: true,
    },

    /*
    ============================================================
    PRODUCT SECTIONS
    ============================================================
    */

    // Best Sellers
    featured: {
      type: Boolean,
      default: false,
    },

    // New Arrivals
    newArrival: {
      type: Boolean,
      default: false,
    },

    // Trending
    trending: {
      type: Boolean,
      default: false,
    },

    // Sale
    sale: {
      type: Boolean,
      default: false,
    },

    /*
    ============================================================
    PRODUCT PAGE CONTENT (all optional)
    ============================================================
    Each section on the product page only renders when its data
    exists, so older products need no migration.
    */

    setIncludes: {
      type: [String],
      default: undefined,
    },

    fabric: {
      type: String,
      trim: true,
    },

    care: {
      type: String,
      trim: true,
    },

    sizeFit: {
      type: String,
      trim: true,
    },

    highlights: {
      type: [
        {
          _id: false,
          title: { type: String, trim: true },
          text: { type: String, trim: true },
        },
      ],
      default: undefined,
    },

    stylingNote: {
      type: String,
      trim: true,
    },

    occasions: {
      type: [String],
      default: undefined,
    },

    detailImageIndex: {
      type: Number,
      min: 0,
    },

    stylingImageIndex: {
      type: Number,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Product: Model<IProduct> =
  mongoose.models.Product ||
  mongoose.model<IProduct>(
    "Product",
    ProductSchema
  );

export default Product;