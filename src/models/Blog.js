import mongoose from "mongoose";
import slugify from "slugify";

const BlogSchema = new mongoose.Schema({
  author: {
    type: String,
    default: "Milan Soni",
    trim: true,
    maxlength: [50, "Author name too long"]
  },
  title: {
    type: String,
    required: [true, "Title is required"],
    trim: true,
    minlength: [5, "Title must be at least 5 characters"],
    maxlength: [250, "Title is too long"]
  },
  slug: {
    type: String,
    required: [true, "Slug is required"],
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: [200, "Slug is too long"]
  },
  content: {
    type: String,
    required: [true, "Content is required"],
    minlength: [10, "Content must be at least 10 characters"],
    maxlength: [10000, "Content is too long"]
  },
  category: {
    type: String,
    default: "General",
    required: [true, "Category is required"]
  },
  thumbnail: {
    type: String,
    default: "",
  },
  image: {
    type: String,
    validate: {
      validator: function (v) {
        return !v || /^https?:\/\/.+/.test(v) || v.startsWith("/");
      },
      message: (props) => `${props.value} is not a valid URL!`
    },
    default: ""
  },
  source: {
    type: String,
    unique: true,
    sparse: true,
    validate: {
      validator: function (v) {
        return !v || /^https?:\/\/.+/.test(v);
      },
      message: (props) => `${props.value} is not a valid URL!`
    }
  },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true
  },
  publishedAt: {
    type: Date,
    default: Date.now,
    required: [true, "Published date is required"]
  }
}, {
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (doc, ret) => {
      delete ret.__v;
      return ret;
    }
  },
  toObject: { virtuals: true }
});


// ✅ FIXED MIDDLEWARE (NO next, ONLY async)
BlogSchema.pre("validate", async function () {
  // Generate slug
  if (!this.slug && this.title) {
    this.slug = slugify(this.title, {
      lower: true,
      strict: true,
      replacement: "-"
    });
  }

  // Ensure unique slug
  if (this.isNew && this.slug) {
    let baseSlug = this.slug;
    let counter = 1;

    while (await mongoose.models.Blog.findOne({ slug: this.slug })) {
      this.slug = `${baseSlug}-${counter++}`;
    }
  }
});


// ✅ POST SAVE (NO CHANGE NEEDED)
BlogSchema.post("save", async function (doc) {
  if (doc.isNew) {
    try {
      await fetch(
        "https://www.google.com/ping?sitemap=https://news.ezydigital.in/sitemap.xml"
      );
    } catch (e) {
      console.error("Google sitemap ping failed", e);
    }
  }
});


// ✅ INDEX
BlogSchema.index({ title: 1, source: 1 }, { unique: true, sparse: true });


// ✅ EXPORT
export default mongoose.models.Blog || mongoose.model("Blog", BlogSchema);
