import { IApi, IOrder, IOrderResponse, IProductResponse } from '../types';

export class LarekApi {
    constructor(protected api: IApi) {}

    getProducts(): Promise<IProductResponse> {
        return this.api.get<IProductResponse>('/product/');
    }

    createOrder(order: IOrder): Promise<IOrderResponse> {
        return this.api.post<IOrderResponse>('/order/', order);
    }
}
