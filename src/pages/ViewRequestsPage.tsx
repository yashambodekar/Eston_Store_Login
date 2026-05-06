import { useEffect, useState } from "react";
import axios from "axios";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Eye, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";

const BASE_URL = import.meta.env.VITE_BACKEND_URL;

interface Request {
  _id: string;
  date: string;
  product: string;
  quantity: number;
  unit: string;
  requestedBy: string;
  acceptedBy?: string;
  status: string;
}

const statuses = [
  "ALL",
  "approved",   // Accepted
  "completed",  // Received
  "pending",
  "rejected",
  "received"
];

const ViewRequestsPage = () => {
  const [requests, setRequests] = useState<Request[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<Request[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("ALL");

  // ✅ Fetch requests
  useEffect(() => {
    const fetchRequests = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("authToken");

        const response = await axios.get(
          `${BASE_URL}/store/request/get-all-request`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (response.data.success) {
          setRequests(response.data.data);
          setFilteredRequests(response.data.data);
        } else {
          setError(response.data.message);
        }
      } catch (err) {
        setError("Error fetching requests");
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, []);

  // ✅ FILTER LOGIC (Search + Status)
  useEffect(() => {
    const filtered = requests.filter((req) => {
      const matchesSearch =
        req.product.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.requestedBy.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        selectedStatus === "ALL" || req.status === selectedStatus;

      return matchesSearch && matchesStatus;
    });

    setFilteredRequests(filtered);
  }, [searchTerm, selectedStatus, requests]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500";
      case "approved":
        return "bg-blue-500";
      case "pending":
        return "bg-gray-500";
      case "rejected":
        return "bg-red-500";
      default:
        return "";
    }
  };

  return (
    <div className="max-w-7xl">

      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
          <Eye className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h2 className="text-2xl font-bold">View Requests</h2>
          <p className="text-sm text-muted-foreground">
            Track all product requests
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-4">

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search product or requester..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Status Filter */}
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="border px-3 py-2 rounded-md text-sm"
        >
          {statuses.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </div>

      {/* Error */}
      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Loading */}
      {loading ? (
        <p>Loading...</p>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>All Requests</CardTitle>
            <CardDescription>Request tracking</CardDescription>
          </CardHeader>

          <CardContent>
            {filteredRequests.length > 0 ? (
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="py-3 px-4 text-left">Date</th>
                    <th className="py-3 px-4 text-left">Product</th>
                    <th className="py-3 px-4 text-left">Quantity</th>
                    <th className="py-3 px-4 text-left">Requested By</th>
                    <th className="py-3 px-4 text-left">Accepted By</th>
                    <th className="py-3 px-4 text-left">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredRequests.map((req) => (
                    <tr key={req._id} className="border-b hover:bg-muted/50">
                      <td className="py-3 px-4">
                        {new Date(req.date).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">{req.product}</td>
                      <td className="py-3 px-4">
                        {req.quantity} {req.unit}
                      </td>
                      <td className="py-3 px-4">{req.requestedBy}</td>
                      <td className="py-3 px-4">
                        {req.acceptedBy || "—"}
                      </td>
                      <td className="py-3 px-4">
                        <Badge className={getStatusColor(req.status)}>
                          {req.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-sm text-muted-foreground">
                No matching requests found.
              </p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ViewRequestsPage;