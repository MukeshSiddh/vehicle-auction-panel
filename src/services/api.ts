import axios from 'axios';

export async function getAuctions(page = 0, size = 20) {
  const { data } = await axios.get(`/api/auctions`, { params: { page, size } });
  return data;
}

export async function getHighestBid(id: string) {
  const { data } = await axios.get(`/api/auctions/${id}/highest-bid`);
  return data;
}

export async function getAuctionDetail(id: string) {
  const { data } = await axios.get(`/api/auctions/${id}`);
  return data as {
    auctionId: string;
    status: string;
    endTime: string;
    basePrice: string;
    reservePrice: string;
    car: { carId: string; make: string; model: string; year: number; vin: string };
    sellerMasked: string;
  };
}

export async function placeBid(id: string, body: { userId: string; amount: string }) {
  const { data } = await axios.post(`/api/auctions/${id}/bids`, body);
  return data;
}


