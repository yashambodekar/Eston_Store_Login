import { useEffect, useState } from "react";
import axios from "axios";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ShoppingBag, Search, Info } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const BASE_URL = import.meta.env.VITE_BACKEND_URL;

interface Product {
  _id: string;
  name: string;
  quantity: number;
}

interface History {
  id: string;
  updatedAt: string;
  updatedFields: string[];
  updatedFieldsCount: number;
  oldValues: any;
  newValues: any;
  updatedBy: string;
}

const ProductsPage = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [historyData, setHistoryData] = useState<History[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);

  // Fetch Products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("authToken");

        const response = await axios.get(
          `${BASE_URL}/store/Product/getProducts`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (response.data.success) {
          setProducts(response.data.data);
          setFilteredProducts(response.data.data);
        }
      } catch {
        setError("Error fetching products");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Search
  useEffect(() => {
    const lower = searchTerm.toLowerCase();
    const sorted = [...products].sort((a, b) => {
      const aMatch = a.name.toLowerCase().includes(lower);
      const bMatch = b.name.toLowerCase().includes(lower);
      if (aMatch && !bMatch) return -1;
      if (!aMatch && bMatch) return 1;
      return a.name.localeCompare(b.name);
    });

    setFilteredProducts(sorted);
  }, [searchTerm, products]);

  // 🔥 Fetch History
  const fetchHistory = async (product: Product) => {
    try {
      setSelectedProduct(product);
      setOpenDialog(true);
      setHistoryLoading(true);

      const token = localStorage.getItem("authToken");

      const res = await axios.get(
        `${BASE_URL}/store/Product/getHistory/${product._id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success) {
        setHistoryData(res.data.data);
      } else {
        setHistoryData([]);
      }
    } catch {
      setHistoryData([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  return (
    <div className="max-w-6xl">

      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
          <ShoppingBag className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-bold">Products</h2>
          <p className="text-sm text-muted-foreground">
            View and search products
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="mb-4 relative w-full sm:w-80">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search product..."
          className="pl-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Product Inventory</CardTitle>
            <CardDescription>All products</CardDescription>
          </CardHeader>

          <CardContent>
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="py-3 px-4 text-left">Product</th>
                  <th className="py-3 px-4 text-left">Quantity</th>
                  <th className="py-3 px-4 text-left">History</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((p) => (
                  <tr key={p._id} className="border-b hover:bg-muted/50">
                    <td className="py-3 px-4">{p.name}</td>

                    <td className="py-3 px-4">
                      <Badge>{p.quantity}</Badge>
                    </td>

                    {/* 🔥 INFO ICON */}
                    <td className="py-3 px-4">
                      <Info
                        className="cursor-pointer text-primary hover:scale-110 transition"
                        onClick={() => fetchHistory(p)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* 🔥 HISTORY DIALOG */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              History - {selectedProduct?.name}
            </DialogTitle>
          </DialogHeader>

          {historyLoading ? (
            <p>Loading history...</p>
          ) : historyData.length === 0 ? (
            <p className="text-muted-foreground">No history found</p>
          ) : (
            <div className="space-y-4">
              {historyData.map((h) => (
                <div
                  key={h.id}
                  className="border rounded-lg p-4 bg-muted/30"
                >
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-muted-foreground">
                      {new Date(h.updatedAt).toLocaleString()}
                    </span>
                    <Badge>{h.updatedBy}</Badge>
                  </div>

                  <div className="text-sm mb-2">
                    Fields Updated: {h.updatedFields.join(", ")}
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="font-semibold text-red-500">Old Values</p>
                      <pre className="bg-red-50 p-2 rounded text-xs">
                        {JSON.stringify(h.oldValues, null, 2)}
                      </pre>
                    </div>

                    <div>
                      <p className="font-semibold text-green-600">New Values</p>
                      <pre className="bg-green-50 p-2 rounded text-xs">
                        {JSON.stringify(h.newValues, null, 2)}
                      </pre>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProductsPage;