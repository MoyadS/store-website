const expressRouter = require("express");
const router = expressRouter.Router();
const Order = require("../models/Order");
const Product = require("../models/Product");
const verifyToken = require("../middleware/verifyToken");

// إنشاء طلب جديد
router.post("/", async (req, res) => {
  try {
    const cartItems = req.body.items; // [{ productId, quantity }, ...]

    if (!cartItems || cartItems.length === 0) {
      return res.status(400).json({ message: "❌ السلة فاضية" });
    }

    let orderItems = [];
    let total = 0;

        for (const cartItem of cartItems) {
      if (!Number.isInteger(cartItem.quantity) || cartItem.quantity < 1) {
        return res.status(400).json({ message: "❌ كمية غير صالحة" });
      }

      const product = await Product.findOneAndUpdate(
        { _id: cartItem.productId, stock: { $gte: cartItem.quantity } },
        { $inc: { stock: -cartItem.quantity } },
        { new: true }
      );

      if (!product) {
        return res.status(400).json({ message: "❌ المنتج غير متوفر أو الكمية غير كافية" });
      }

      orderItems.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: cartItem.quantity
      });

      total += product.price * cartItem.quantity;
    }

    const newOrder = new Order({
      items: orderItems,
      total: total
    });

    await newOrder.save();

    res.json({ message: "✅ تم إنشاء الطلب بنجاح", orderId: newOrder._id, total });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "❌ حدث خطأ بالسيرفر" });
  }
});

// جلب كل الطلبات
router.get("/", verifyToken, async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 });
  res.json(orders);
});

module.exports = router;