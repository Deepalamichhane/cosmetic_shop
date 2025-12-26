import { ShoppingBag, User, Search } from 'lucide-react';
import { useContext, useState, useEffect } from 'react';
import { CartContext } from '../context/CartContext';
import { UserContext } from '../context/UserContext';
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar({ onCartClick, onUserClick }) {
    const { cart } = useContext(CartContext);
    const { user } = useContext(UserContext); // 🚨 NEW: Get the user state
    const [searchTerm, setSearchTerm] = useState('');
    const [isBouncing, setIsBouncing] = useState(false);
    const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/?search=${searchTerm}`);
      setSearchTerm(''); // Clear input after searching
    }
  };

  const itemCount = cart.reduce((total, item) => total + item.quantity, 0);

  useEffect(() => {
    if (itemCount === 0) return;
    setIsBouncing(true);
    const timer = setTimeout(() => setIsBouncing(false), 300);
    return () => clearTimeout(timer);
  }, [itemCount]);

  const handleUserIconClick = () => {
    if (user) {
      // User is logged in, navigate to the dashboard
      navigate('/dashboard'); 
    } else {
      // User is NOT logged in, open the authentication modal
      onUserClick(); 
    }
  };  


  return (
    <nav className="flex items-center justify-between px-10 py-6 bg-white border-b border-beauty-pink sticky top-0 z-50">
      <Link to="/" className="text-2xl font-serif tracking-widest text-beauty-charcoal shrink-0">
        GLAM AND GLORY
      </Link>

      <div className="hidden md:flex items-center space-x-8">
        {/* SEARCH FORM */}
        <form onSubmit={handleSearch} className="flex items-center border-b border-gray-200 py-1">
          <input 
            type="text" 
            placeholder="Search products..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="outline-none text-sm px-2 w-40 focus:w-56 transition-all bg-transparent"
          />
          <button type="submit">
            <Search size={18} className="text-gray-400 hover:text-beauty-rose cursor-pointer" />
          </button>
        </form>

        <div className="flex space-x-6 text-sm uppercase tracking-tight text-gray-400">
          <Link to="/" className="hover:text-beauty-rose transition-colors">Shop All</Link>
          <a href="#" className="hover:text-beauty-rose transition-colors">Skincare</a>
        </div>
      </div>

      
      <div className="flex items-center space-x-6 text-beauty-charcoal">
        <div onClick={handleUserIconClick} className="cursor-pointer hover:text-beauty-rose transition-colors">
          <User size={20} className={user ? 'text-[#f3a5b5]' : 'text-beauty-charcoal'} />
         </div> 

        <div 
          onClick={onCartClick} 
          className={`relative group cursor-pointer transition-transform ${isBouncing ? 'animate-cart-bounce' : ''}`}
        >
          <ShoppingBag size={20} className="group-hover:text-beauty-rose transition-colors" />
          {itemCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-beauty-rose text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full">
              {itemCount}
            </span>
          )}
        </div>
      </div>
    </nav>
  );
}