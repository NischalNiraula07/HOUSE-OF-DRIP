import { useState, useContext, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { CartContext } from '../context/CartContext'
import ProductFilter from '../components/ProductFilter'
import { productAPI } from '../services/api'
import ShopMotion from '../components/ShopMotion'

// Default products for offline mode
const defaultProducts = [
	{
		_id: '1',
		name: 'Raw Nepalese Selvedge',
		price: null,
		category: 'denim',
		rating: null,
		image: null,
		description: 'Raw denim with a structured street silhouette',
	},
	{
		_id: '2',
		name: 'Classic Straight Denim',
		price: null,
		category: 'denim',
		rating: null,
		image: null,
		description: 'A balanced straight fit for everyday wear',
	},
	{
		_id: '3',
		name: 'House Denim Jacket',
		price: null,
		category: 'jackets',
		rating: null,
		image: null,
		description: 'Denim construction in a refined outer layer',
	},
	{
		_id: '4',
		name: 'Limited Selvedge Run',
		price: null,
		category: 'limited',
		rating: null,
		image: null,
		description: 'Small-run denim with heritage detailing',
	},
]

export default function Store() {
	const { cart, addToCart, removeFromCart } = useContext(CartContext)
	const [products, setProducts] = useState([])
	const [loading, setLoading] = useState(true)
	const [showCart, setShowCart] = useState(false)
	const [toast, setToast] = useState(null)
	const [filters, setFilters] = useState({
		category: 'all',
		priceRange: [0, 500],
		sortBy: 'popular',
	})

	// Fetch products from API with fallback
	useEffect(() => {
		const fetchProducts = async () => {
			try {
				setLoading(true)
				const response = await productAPI.getAll()
				setProducts(response.data || defaultProducts)
			} catch (error) {
				console.error('Failed to fetch products, using defaults:', error)
				setProducts(defaultProducts)
			} finally {
				setLoading(false)
			}
		}
		fetchProducts()
	}, [])
	const handleFilterChange = (newFilters) => {
		setFilters(newFilters)
	}

	const addToCartHandler = (product) => {
		addToCart(product)
		setToast(`${product.name} added to cart!`)
		setTimeout(() => setToast(null), 3000)
	}

	const removeFromCartHandler = (index) => {
		removeFromCart(index)
	}

	const totalPrice = cart.reduce((sum, item) => sum + item.price, 0)

	const filteredProducts = products
		.filter((p) => {
			const categoryMatch =
				filters.category === 'all' || p.category === filters.category
			const priceMatch =
				p.price >= filters.priceRange[0] && p.price <= filters.priceRange[1]
			return categoryMatch && priceMatch
		})
		.sort((a, b) => {
			switch (filters.sortBy) {
				case 'price-low':
					return a.price - b.price
				case 'price-high':
					return b.price - a.price
				case 'rating':
					return b.rating - a.rating
				case 'newest':
					return b.id - a.id
				default:
					return 0
			}
		})

	return (
		<div className="pt-[72px] bg-[#f6f0ea] min-h-screen text-[#1e1a1a]">
			{toast && (
				<div className="fixed top-20 left-1/2 -translate-x-1/2 z-[999] bg-black dark:bg-gray-700 text-white px-6 py-3 rounded-full shadow-lg animate-fadeIn">
					{toast}
				</div>
			)}

			<div className="max-w-7xl mx-auto px-6 py-12">
				{/* Hero Section */}
				<div className="hod-shop-hero" data-reveal>
					<div>
						<p className="hod-kicker">House of Drip · Collection</p>
						<h1>
							Selvedge
							<br />
							Denim.
						</h1>
					</div>
					<div className="hod-shop-hero-meta">
						<span>MADE IN NEPAL</span>
						<span>100% COTTON</span>
						<span>est. 2025</span>
					</div>
				</div>

				<div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
					{/* Sidebar with ProductFilter */}
					<div className="lg:col-span-1" data-reveal>
						<div className="lg:sticky lg:top-24 lg:self-start min-w-0">
							<div className="bg-[#fff] border border-[#e4dcd4] p-5">
								<ProductFilter
									filters={filters}
									onFilterChange={handleFilterChange}
								/>

								{/* Cart Summary */}
								<div className="mt-8 border-t border-gray-300 dark:border-gray-700 pt-6">
									<h3 className="text-lg font-bold mb-4 text-black dark:text-white">
										Cart ({cart.length})
									</h3>
									<button
										onClick={() => setShowCart(!showCart)}
										className="w-full bg-[#510f10] text-white border border-[#510f10] py-3 rounded-[2px] hover:opacity-90 transition-opacity font-medium"
									>
										{showCart ? 'Hide Cart' : 'View Cart'}
									</button>
								</div>
							</div>
						</div>
					</div>

					{/* Main Content */}
					<div className="lg:col-span-3" data-reveal>
						{!showCart ? (
							<>
								{/* Products Grid */}
								<div>
									<div className="hod-shop-collection-rail">
										<button
											onClick={() =>
												handleFilterChange({ ...filters, category: 'all' })
											}
											className={
												filters.category === 'all' ? 'is-active' : ''
											}
										>
											All
										</button>
										<button
											onClick={() =>
												handleFilterChange({ ...filters, category: 'denim' })
											}
											className={
												filters.category === 'denim' ? 'is-active' : ''
											}
										>
											Denim
										</button>
										<button
											onClick={() =>
												handleFilterChange({ ...filters, category: 'jackets' })
											}
											className={
												filters.category === 'jackets' ? 'is-active' : ''
											}
										>
											Jackets
										</button>
										<button
											onClick={() =>
												handleFilterChange({ ...filters, category: 'limited' })
											}
											className={
												filters.category === 'limited' ? 'is-active' : ''
											}
										>
											Limited
										</button>
									</div>

									<h2 className="hod-shop-heading">
										{filters.category === 'all'
											? 'All Denim'
											: filters.category.charAt(0).toUpperCase() +
											  filters.category.slice(1)}
									</h2>
									{filteredProducts.length === 0 ? (
										<p className="text-center text-gray-600 py-12 text-lg">
											No products found matching your filters
										</p>
									) : loading ? (
										<p className="text-center text-gray-600 py-12">
											Loading products...
										</p>
									) : (
										<div className="hod-shop-grid">
											{filteredProducts.map((product) => (
												<div
													key={product._id || product.id}
													className="hod-shop-card"
												>
													<Link
														to={`/product/${product._id || product.id}`}
														className="block"
													>
														<div className="hod-shop-image">
															<div className="hod-shop-image-inner">
																<span className="hod-shop-image-mark">HOD</span>
															</div>
														</div>
													</Link>
													<div className="hod-shop-card-body">
														<div className="p-6">
															<Link
																to={`/product/${product._id || product.id}`}
																className="block hover:text-blue-600 transition-colors"
															>
																<p className="hod-shop-category">
																	{product.category || 'Denim'}
																</p>
																<h3>{product.name}</h3>
															</Link>
															<div className="flex justify-between items-center mb-4">
																<div className="hod-shop-price">
																	<strong>
																		{product.price
																			? `$${product.price}`
																			: 'Price [PLACEHOLDER]'}
																	</strong>
																</div>
															</div>
															<div className="hod-shop-actions">
																<button
																	onClick={() => addToCartHandler(product)}
																	className="hod-shop-primary"
																>
																	Add to Cart
																</button>
																<Link
																	to={`/product/${product._id || product.id}`}
																	className="hod-shop-secondary"
																>
																	View Details
																</Link>
															</div>
														</div>
													</div>
												</div>
											))}
										</div>
									)}
								</div>
							</>
						) : (
							/* Cart View */
							<div className="hod-shop-cart">
								<h2 className="text-3xl font-bold mb-8">Shopping Cart</h2>
								{cart.length === 0 ? (
									<p className="text-center text-gray-600 py-12 text-lg">
										Your cart is empty
									</p>
								) : (
									<>
										<div className="space-y-4 mb-8">
											{cart.map((item, index) => (
												<div
													key={index}
													className="flex justify-between items-center bg-gray-50 p-4 rounded-lg border border-gray-200"
												>
													<div className="flex items-center gap-4">
														<span className="text-4xl">{item.image}</span>
														<div>
															<h4 className="font-bold text-gray-900">
																{item.name}
															</h4>
															<p className="text-gray-600">
																${item.price}
															</p>
														</div>
													</div>
													<button
														onClick={() => removeFromCartHandler(index)}
														className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition-colors"
													>
														Remove
													</button>
												</div>
											))}
										</div>
										<div className="border-t-2 border-gray-300 pt-6">
											<div className="flex justify-between items-center mb-6">
												<span className="text-2xl font-bold">Total:</span>
												<span className="text-3xl font-bold text-black">
													${totalPrice.toFixed(2)}
												</span>
											</div>
											<Link
												to="/checkout"
												className="block w-full bg-[#510f10] text-white py-3 rounded-[2px] border border-[#510f10] font-medium"
											>
												Proceed to Checkout
											</Link>
										</div>
									</>
								)}
							</div>
						)}
					</div>
				</div>
			</div>

			{/* Animation Controller - Mount beside the shop layout */}
			<ShopMotion filtersActive={`${filters.category}-${filters.sortBy}-${filters.priceRange.join('-')}`} />
		</div>
	)
}
