import Map "mo:core/Map";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import List "mo:core/List";
import Nat "mo:core/Nat";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  type Product = {
    id : Nat;
    name : Text;
    category : ProductCategory;
    fragranceType : FragranceType;
    longevity : Text;
    usageTags : [Text];
    topNotes : [Text];
    heartNotes : [Text];
    baseNotes : [Text];
    price : Nat; // in paise
    stock : Nat;
    isLimitedEdition : Bool;
    isFeaturedCollection : Bool;
  };

  type ProductCategory = {
    #eauDeParfum;
    #eauDeToilette;
    #luxuryAttar;
    #bodyMist;
    #comboPack;
  };

  type FragranceType = {
    #floral;
    #citrus;
    #woody;
    #oriental;
    #fresh;
    #spicy;
    #gourmand;
    #herbal;
    #fruity;
    #musk;
  };

  type AppOrder = {
    id : Nat;
    userId : Principal;
    items : [OrderItem];
    totalAmount : Nat;
    couponApplied : ?Text;
    discountAmount : Nat;
    paymentMethod : PaymentMethod;
    status : OrderStatus;
    createdAt : Int;
  };

  type OrderItem = {
    productId : Nat;
    productName : Text;
    price : Nat;
    quantity : Nat;
    subtotal : Nat;
  };

  type PaymentMethod = {
    #upi;
    #debitCard;
    #creditCard;
    #netBanking;
  };

  type OrderStatus = {
    #pending;
    #processing;
    #shipped;
    #delivered;
    #cancelled;
  };

  type Review = {
    id : Nat;
    productId : Nat;
    userId : Principal;
    rating : Nat;
    comment : Text;
    createdAt : Int;
  };

  type User = {
    id : Nat;
    principal : Principal;
    name : ?Text;
    savedAddresses : [Text];
    wishlist : [Nat];
    loyaltyPoints : Nat;
    subscriptionActive : Bool;
    createdAt : Int;
  };

  // UserProfile type required by the frontend
  public type UserProfile = {
    name : ?Text;
    savedAddresses : [Text];
    wishlist : [Nat];
    loyaltyPoints : Nat;
    subscriptionActive : Bool;
  };

  type Coupon = {
    code : Text;
    discountPercent : Nat;
    expiryTimestamp : Int;
  };

  type Cart = {
    items : [CartItem];
    lastUpdated : Int;
  };

  type CartItem = {
    productId : Nat;
    quantity : Nat;
  };

  let products = Map.empty<Nat, Product>();
  let appOrders = Map.empty<Nat, AppOrder>();
  let reviews = Map.empty<Nat, Review>();
  let users = Map.empty<Principal, User>();
  let coupons = Map.empty<Text, Coupon>();
  let carts = Map.empty<Principal, Cart>();

  var nextProductId = 1001;
  var nextOrderId = 5001;
  var nextReviewId = 9001;
  var nextUserId = 7001;

  // Access control
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // ─── Initialization (admin-only) ───────────────────────────────────────────

  public shared ({ caller }) func initialize() : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can initialize");
    };
    initializeProducts();
    initializeCoupons();
  };

  func initializeProducts() {
    let initialProducts : [Product] = [
      {
        id = 1001;
        name = "Azurine";
        category = #eauDeParfum;
        fragranceType = #fresh;
        longevity = "6-8 hours";
        usageTags = ["daily", "casual"];
        topNotes = ["bergamot", "lemon"];
        heartNotes = ["lavender", "sage"];
        baseNotes = ["sandalwood", "musk"];
        price = 99900;
        stock = 50;
        isLimitedEdition = false;
        isFeaturedCollection = true;
      },
      {
        id = 1002;
        name = "Citrino";
        category = #eauDeToilette;
        fragranceType = #citrus;
        longevity = "4-6 hours";
        usageTags = ["summer", "daytime"];
        topNotes = ["grapefruit", "orange"];
        heartNotes = ["jasmine", "rose"];
        baseNotes = ["cedarwood", "amber"];
        price = 69900;
        stock = 80;
        isLimitedEdition = false;
        isFeaturedCollection = false;
      },
      {
        id = 1003;
        name = "Oud Noir";
        category = #luxuryAttar;
        fragranceType = #woody;
        longevity = "10-12 hours";
        usageTags = ["special occasions"];
        topNotes = ["saffron", "rose"];
        heartNotes = ["agarwood", "patchouli"];
        baseNotes = ["oud", "musk"];
        price = 129900;
        stock = 30;
        isLimitedEdition = true;
        isFeaturedCollection = true;
      },
      {
        id = 1004;
        name = "Blossom Mist";
        category = #bodyMist;
        fragranceType = #floral;
        longevity = "2-4 hours";
        usageTags = ["refreshing", "daily"];
        topNotes = ["apple", "peach"];
        heartNotes = ["peony", "rose"];
        baseNotes = ["musk", "amber"];
        price = 49900;
        stock = 120;
        isLimitedEdition = false;
        isFeaturedCollection = false;
      },
      {
        id = 1005;
        name = "Essence Collection";
        category = #comboPack;
        fragranceType = #oriental;
        longevity = "Varies";
        usageTags = ["gift set"];
        topNotes = ["mixed fruits"];
        heartNotes = ["spices"];
        baseNotes = ["musk"];
        price = 199900;
        stock = 25;
        isLimitedEdition = true;
        isFeaturedCollection = true;
      },
      {
        id = 1006;
        name = "Serenata";
        category = #eauDeParfum;
        fragranceType = #floral;
        longevity = "6-8 hours";
        usageTags = ["evening", "special occasions"];
        topNotes = ["jasmine", "neroli"];
        heartNotes = ["rose", "ylang-ylang"];
        baseNotes = ["vanilla", "musk"];
        price = 99900;
        stock = 45;
        isLimitedEdition = false;
        isFeaturedCollection = false;
      },
      {
        id = 1007;
        name = "Velvet Oud";
        category = #luxuryAttar;
        fragranceType = #oriental;
        longevity = "12+ hours";
        usageTags = ["luxury", "evening"];
        topNotes = ["cardamom", "saffron"];
        heartNotes = ["rose", "oud"];
        baseNotes = ["amber", "musk"];
        price = 129900;
        stock = 20;
        isLimitedEdition = true;
        isFeaturedCollection = true;
      },
      {
        id = 1008;
        name = "Aqua Breeze";
        category = #eauDeToilette;
        fragranceType = #fresh;
        longevity = "4-5 hours";
        usageTags = ["summer", "sport"];
        topNotes = ["sea salt", "mint"];
        heartNotes = ["aquatic", "cucumber"];
        baseNotes = ["white musk", "driftwood"];
        price = 69900;
        stock = 60;
        isLimitedEdition = false;
        isFeaturedCollection = false;
      },
      {
        id = 1009;
        name = "Rose Elixir Mist";
        category = #bodyMist;
        fragranceType = #floral;
        longevity = "2-3 hours";
        usageTags = ["daily", "romantic"];
        topNotes = ["rose", "lychee"];
        heartNotes = ["peony", "magnolia"];
        baseNotes = ["sandalwood", "musk"];
        price = 49900;
        stock = 100;
        isLimitedEdition = false;
        isFeaturedCollection = false;
      },
      {
        id = 1010;
        name = "Spice Route";
        category = #eauDeParfum;
        fragranceType = #spicy;
        longevity = "7-9 hours";
        usageTags = ["winter", "evening"];
        topNotes = ["black pepper", "ginger"];
        heartNotes = ["cinnamon", "clove"];
        baseNotes = ["vetiver", "patchouli"];
        price = 99900;
        stock = 35;
        isLimitedEdition = false;
        isFeaturedCollection = true;
      },
      {
        id = 1011;
        name = "Festive Trio";
        category = #comboPack;
        fragranceType = #fruity;
        longevity = "Varies";
        usageTags = ["gift set", "festive"];
        topNotes = ["berries", "citrus"];
        heartNotes = ["floral", "spice"];
        baseNotes = ["musk", "wood"];
        price = 199900;
        stock = 15;
        isLimitedEdition = true;
        isFeaturedCollection = true;
      },
      {
        id = 1012;
        name = "Herbal Zen";
        category = #eauDeToilette;
        fragranceType = #herbal;
        longevity = "4-6 hours";
        usageTags = ["wellness", "daily"];
        topNotes = ["eucalyptus", "basil"];
        heartNotes = ["lavender", "chamomile"];
        baseNotes = ["cedarwood", "vetiver"];
        price = 69900;
        stock = 55;
        isLimitedEdition = false;
        isFeaturedCollection = false;
      },
    ];

    for (product in initialProducts.vals()) {
      products.add(product.id, product);
    };

    nextProductId := 1013;
  };

  func initializeCoupons() {
    let initialCoupons : [Coupon] = [
      {
        code = "ZIRUCHI10";
        discountPercent = 10;
        expiryTimestamp = Time.now() + (90 * 24 * 60 * 60 * 1_000_000_000);
      },
      {
        code = "WELCOME15";
        discountPercent = 15;
        expiryTimestamp = Time.now() + (180 * 24 * 60 * 60 * 1_000_000_000);
      },
      {
        code = "FESTIVE20";
        discountPercent = 20;
        expiryTimestamp = Time.now() + (60 * 24 * 60 * 60 * 1_000_000_000);
      },
    ];

    for (coupon in initialCoupons.vals()) {
      coupons.add(coupon.code, coupon);
    };
  };

  // ─── Internal helpers ──────────────────────────────────────────────────────

  func getProductInternal(productId : Nat) : Product {
    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product not found") };
      case (?product) { product };
    };
  };

  func getUserByPrincipal(principal : Principal) : User {
    switch (users.get(principal)) {
      case (null) { Runtime.trap("User not found") };
      case (?user) { user };
    };
  };

  func getCouponInternal(couponCode : Text) : Coupon {
    switch (coupons.get(couponCode)) {
      case (null) { Runtime.trap("Coupon not found") };
      case (?coupon) { coupon };
    };
  };

  func calculateDiscountAmount(total : Nat, discountPercent : Nat) : Nat {
    (total * discountPercent) / 100;
  };

  func userToProfile(user : User) : UserProfile {
    {
      name = user.name;
      savedAddresses = user.savedAddresses;
      wishlist = user.wishlist;
      loyaltyPoints = user.loyaltyPoints;
      subscriptionActive = user.subscriptionActive;
    };
  };

  // ─── Product queries (public / guest accessible) ───────────────────────────

  public query func getProduct(productId : Nat) : async Product {
    getProductInternal(productId);
  };

  public query func getAllProducts() : async [Product] {
    products.values().toArray();
  };

  public query func getFeaturedProducts() : async [Product] {
    products.values().toArray().filter<Product>(
      func(p) { p.isFeaturedCollection },
    );
  };

  public query func getProductsByCategory(category : ProductCategory) : async [Product] {
    products.values().toArray().filter<Product>(
      func(p) { p.category == category },
    );
  };

  // ─── User profile (required by frontend) ──────────────────────────────────

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get their profile");
    };
    switch (users.get(caller)) {
      case (null) { null };
      case (?user) { ?userToProfile(user) };
    };
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    let existing = users.get(caller);
    let (userId, createdAt) = switch (existing) {
      case (null) {
        let uid = nextUserId;
        nextUserId += 1;
        (uid, Time.now());
      };
      case (?u) { (u.id, u.createdAt) };
    };
    let updatedUser : User = {
      id = userId;
      principal = caller;
      name = profile.name;
      savedAddresses = profile.savedAddresses;
      wishlist = profile.wishlist;
      loyaltyPoints = profile.loyaltyPoints;
      subscriptionActive = profile.subscriptionActive;
      createdAt = createdAt;
    };
    users.add(caller, updatedUser);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    switch (users.get(user)) {
      case (null) { null };
      case (?u) { ?userToProfile(u) };
    };
  };

  // ─── User account management (user-only) ──────────────────────────────────

  public shared ({ caller }) func loginOrRegisterUser(name : Text) : async User {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can register");
    };
    switch (users.get(caller)) {
      case (?user) { user };
      case (null) {
        let newUser : User = {
          id = nextUserId;
          principal = caller;
          name = ?name;
          savedAddresses = [];
          wishlist = [];
          loyaltyPoints = 0;
          subscriptionActive = false;
          createdAt = Time.now();
        };
        users.add(caller, newUser);
        nextUserId += 1;
        newUser;
      };
    };
  };

  public shared ({ caller }) func updateUserName(newName : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update their name");
    };
    let user = getUserByPrincipal(caller);
    let updatedUser = { user with name = ?newName };
    users.add(caller, updatedUser);
  };

  public shared ({ caller }) func addAddress(address : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add addresses");
    };
    let user = getUserByPrincipal(caller);
    let updatedAddresses = user.savedAddresses.concat([address]);
    let updatedUser = { user with savedAddresses = updatedAddresses };
    users.add(caller, updatedUser);
  };

  public shared ({ caller }) func removeAddress(address : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove addresses");
    };
    let user = getUserByPrincipal(caller);
    let filteredAddresses = user.savedAddresses.filter(
      func(addr) { addr != address },
    );
    let updatedUser = { user with savedAddresses = filteredAddresses };
    users.add(caller, updatedUser);
  };

  public shared ({ caller }) func addToWishlist(productId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can manage wishlist");
    };
    let user = getUserByPrincipal(caller);
    let alreadyIn = user.wishlist.find(func(id) { id == productId });
    if (alreadyIn != null) {
      Runtime.trap("Product already in wishlist");
    };
    let updatedWishlist = user.wishlist.concat([productId]);
    let updatedUser = { user with wishlist = updatedWishlist };
    users.add(caller, updatedUser);
  };

  public shared ({ caller }) func removeFromWishlist(productId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can manage wishlist");
    };
    let user = getUserByPrincipal(caller);
    let filteredWishlist = user.wishlist.filter(
      func(id) { id != productId },
    );
    let updatedUser = { user with wishlist = filteredWishlist };
    users.add(caller, updatedUser);
  };

  public shared ({ caller }) func toggleSubscription() : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can toggle subscription");
    };
    let user = getUserByPrincipal(caller);
    let newStatus = not user.subscriptionActive;
    let updatedUser = { user with subscriptionActive = newStatus };
    users.add(caller, updatedUser);
    newStatus;
  };

  public query ({ caller }) func getMyProfile() : async User {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their profile");
    };
    getUserByPrincipal(caller);
  };

  // ─── Cart (user-only) ──────────────────────────────────────────────────────

  public shared ({ caller }) func addToCart(productId : Nat, quantity : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can manage cart");
    };
    if (quantity == 0) { Runtime.trap("Quantity must be greater than 0") };
    let _ = getProductInternal(productId); // validate product exists

    let existingCart = carts.get(caller);
    let currentItems : [CartItem] = switch (existingCart) {
      case (null) { [] };
      case (?c) { c.items };
    };

    let filtered = currentItems.filter(
      func(item) { item.productId != productId },
    );
    let newItem : CartItem = { productId; quantity };
    let newItems = filtered.concat([newItem]);

    let newCart : Cart = {
      items = newItems;
      lastUpdated = Time.now();
    };
    carts.add(caller, newCart);
  };

  public shared ({ caller }) func removeFromCart(productId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can manage cart");
    };
    let existingCart = carts.get(caller);
    let currentItems : [CartItem] = switch (existingCart) {
      case (null) { [] };
      case (?c) { c.items };
    };
    let filtered = currentItems.filter(
      func(item) { item.productId != productId },
    );
    if (filtered.size() == 0) {
      carts.remove(caller);
    } else {
      let newCart : Cart = {
        items = filtered;
        lastUpdated = Time.now();
      };
      carts.add(caller, newCart);
    };
  };

  public query ({ caller }) func getCart() : async ?Cart {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their cart");
    };
    carts.get(caller);
  };

  // ─── Coupon (user-only) ────────────────────────────────────────────────────

  public shared ({ caller }) func applyCoupon(
    totalAmount : Nat,
    couponCode : Text,
  ) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can apply coupons");
    };
    let coupon = getCouponInternal(couponCode);
    if (Time.now() > coupon.expiryTimestamp) {
      Runtime.trap("Coupon has expired");
    };
    if (coupon.discountPercent > 100) {
      Runtime.trap("Invalid discount percentage");
    };
    calculateDiscountAmount(totalAmount, coupon.discountPercent);
  };

  // ─── Orders (user-only) ────────────────────────────────────────────────────

  public type PlaceOrderResult = {
    orderId : Nat;
    finalAmount : Nat;
    loyaltyPointsEarned : Nat;
  };

  public shared ({ caller }) func placeOrder(
    items : [OrderItem],
    totalAmount : Nat,
    couponApplied : ?Text,
    discountAmount : Nat,
    paymentMethod : PaymentMethod,
  ) : async PlaceOrderResult {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can place orders");
    };

    // Validate and deduct stock
    for (item in items.vals()) {
      let product = getProductInternal(item.productId);
      if (product.stock < item.quantity) {
        Runtime.trap("Insufficient stock for product: " # product.name);
      };
      let updatedProduct = { product with stock = product.stock - item.quantity };
      products.add(product.id, updatedProduct);
    };

    let finalAmount = if (totalAmount > discountAmount) {
      totalAmount - discountAmount;
    } else { 0 };

    // Award loyalty points: 1 point per ₹10 spent (₹10 = 1000 paise)
    let loyaltyPointsEarned = finalAmount / 1000;

    let orderId = nextOrderId;
    let newOrder : AppOrder = {
      id = orderId;
      userId = caller;
      items;
      totalAmount = finalAmount;
      couponApplied;
      discountAmount;
      paymentMethod;
      status = #pending;
      createdAt = Time.now();
    };

    appOrders.add(orderId, newOrder);
    nextOrderId += 1;

    // Update user loyalty points
    switch (users.get(caller)) {
      case (null) {};
      case (?user) {
        let updatedUser = {
          user with loyaltyPoints = user.loyaltyPoints + loyaltyPointsEarned
        };
        users.add(caller, updatedUser);
      };
    };

    // Clear cart after order
    carts.remove(caller);

    { orderId; finalAmount; loyaltyPointsEarned };
  };

  public query ({ caller }) func getOrder(orderId : Nat) : async ?AppOrder {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view orders");
    };
    switch (appOrders.get(orderId)) {
      case (null) { null };
      case (?o) {
        // Only the owner or admin can view the order
        if (o.userId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: You can only view your own orders");
        };
        ?o;
      };
    };
  };

  public query ({ caller }) func getMyOrders() : async [AppOrder] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their orders");
    };
    appOrders.values().toArray().filter<AppOrder>(
      func(o) { o.userId == caller },
    );
  };

  // getUserOrders: caller must be the user themselves or an admin
  public query ({ caller }) func getUserOrders(userId : Principal) : async [AppOrder] {
    if (caller != userId and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own orders");
    };
    appOrders.values().toArray().filter<AppOrder>(
      func(o) { o.userId == userId },
    );
  };

  // ─── Reviews (user-only) ───────────────────────────────────────────────────

  public shared ({ caller }) func submitReview(
    productId : Nat,
    rating : Nat,
    comment : Text,
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can submit reviews");
    };
    if (rating < 1 or rating > 5) {
      Runtime.trap("Rating must be between 1 and 5");
    };

    // Verify the user has ordered this product
    let userOrdersList = appOrders.values().toArray().filter(
      func(o) { o.userId == caller },
    );
    let hasOrdered = userOrdersList.find<AppOrder>(
      func(o) {
        o.items.find<OrderItem>(
          func(item) { item.productId == productId },
        ) != null;
      },
    ) != null;

    if (not hasOrdered) {
      Runtime.trap("You can only review products you have ordered");
    };

    // Check if already reviewed
    let alreadyReviewed = reviews.values().toArray().find<Review>(
      func(r) { r.productId == productId and r.userId == caller },
    ) != null;

    if (alreadyReviewed) {
      Runtime.trap("You have already reviewed this product");
    };

    let reviewId = nextReviewId;
    let newReview : Review = {
      id = reviewId;
      productId;
      userId = caller;
      rating;
      comment;
      createdAt = Time.now();
    };

    reviews.add(reviewId, newReview);
    nextReviewId += 1;
  };

  // Reviews are publicly readable
  public query func getProductReviews(productId : Nat) : async [Review] {
    reviews.values().toArray().filter<Review>(
      func(r) { r.productId == productId },
    );
  };

  public query func getProductAverageRating(productId : Nat) : async { reviews : [Review]; averageRating : Nat } {
    let productReviews = reviews.values().toArray().filter(
      func(r) { r.productId == productId },
    );
    let total = productReviews.foldLeft(
      0,
      func(acc, r) { acc + r.rating },
    );
    let avg = if (productReviews.size() == 0) { 0 } else {
      total / productReviews.size();
    };
    { reviews = productReviews; averageRating = avg };
  };

  public query ({ caller }) func hasUserReviewedProduct(productId : Nat) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can check review status");
    };
    reviews.values().toArray().find<Review>(
      func(r) { r.productId == productId and r.userId == caller },
    ) != null;
  };

  // ─── Admin functions ───────────────────────────────────────────────────────

  public shared ({ caller }) func createProduct(
    name : Text,
    category : ProductCategory,
    fragranceType : FragranceType,
    longevity : Text,
    usageTags : [Text],
    topNotes : [Text],
    heartNotes : [Text],
    baseNotes : [Text],
    price : Nat,
    stock : Nat,
    isLimitedEdition : Bool,
    isFeaturedCollection : Bool,
  ) : async Nat {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can create products");
    };
    let productId = nextProductId;
    let newProduct : Product = {
      id = productId;
      name;
      category;
      fragranceType;
      longevity;
      usageTags;
      topNotes;
      heartNotes;
      baseNotes;
      price;
      stock;
      isLimitedEdition;
      isFeaturedCollection;
    };
    products.add(productId, newProduct);
    nextProductId += 1;
    productId;
  };

  public type UpdateProductArgs = {
    name : Text;
    category : ProductCategory;
    fragranceType : FragranceType;
    longevity : Text;
    usageTags : [Text];
    topNotes : [Text];
    heartNotes : [Text];
    baseNotes : [Text];
    price : Nat;
    stock : Nat;
    isLimitedEdition : Bool;
    isFeaturedCollection : Bool;
  };

  public shared ({ caller }) func updateProduct(
    productId : Nat,
    update : UpdateProductArgs,
  ) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update products");
    };
    let existingProduct = getProductInternal(productId);
    let updatedProduct : Product = {
      existingProduct with
      name = update.name;
      category = update.category;
      fragranceType = update.fragranceType;
      longevity = update.longevity;
      usageTags = update.usageTags;
      topNotes = update.topNotes;
      heartNotes = update.heartNotes;
      baseNotes = update.baseNotes;
      price = update.price;
      stock = update.stock;
      isLimitedEdition = update.isLimitedEdition;
      isFeaturedCollection = update.isFeaturedCollection;
    };
    products.add(productId, updatedProduct);
  };

  public shared ({ caller }) func deleteProduct(productId : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete products");
    };
    products.remove(productId);
  };

  public shared ({ caller }) func updateOrderStatus(
    orderId : Nat,
    newStatus : OrderStatus,
  ) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update order status");
    };
    switch (appOrders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        let updatedOrder = { order with status = newStatus };
        appOrders.add(orderId, updatedOrder);
      };
    };
  };

  public query ({ caller }) func getAllOrders() : async [AppOrder] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view all orders");
    };
    appOrders.values().toArray();
  };

  public query ({ caller }) func getOrdersByStatus(status : OrderStatus) : async [AppOrder] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can filter orders by status");
    };
    appOrders.values().toArray().filter<AppOrder>(
      func(o) { o.status == status },
    );
  };

  public type InventoryItem = {
    productId : Nat;
    productName : Text;
    currentStock : Nat;
  };

  public query ({ caller }) func getInventorySummary() : async [InventoryItem] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view inventory summary");
    };
    products.values().toArray().map<Product, InventoryItem>(
      func(p) {
        {
          productId = p.id;
          productName = p.name;
          currentStock = p.stock;
        };
      },
    );
  };

  public shared ({ caller }) func addCoupon(
    code : Text,
    discountPercent : Nat,
    expiryTimestamp : Int,
  ) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can add coupons");
    };
    if (discountPercent > 100) {
      Runtime.trap("Discount percent cannot exceed 100");
    };
    let newCoupon : Coupon = { code; discountPercent; expiryTimestamp };
    coupons.add(code, newCoupon);
  };

  public query ({ caller }) func getAllCoupons() : async [Coupon] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view all coupons");
    };
    coupons.values().toArray();
  };
};
