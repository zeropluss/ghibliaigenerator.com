export const runtime = "edge";

import { NextRequest, NextResponse } from 'next/server';
import { getUserInfo } from "@/services/user";
import axios, {AxiosRequestConfig} from 'axios';
import {authedFetch} from "@/services/backend";

export async function POST(req: NextRequest) {
  return handleRequest(req);
}

export async function GET(req: NextRequest) {
  return handleRequest(req);
}

async function handleRequest(req: NextRequest) {
  const url = new URL(req.url);
  const apiPath = url.pathname.replace('/api/', '');

  try {
    const user = await getUserInfo();
    if (!user || !user.email || user.email.length === 0) {
      return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
    }

    let headers = Object.fromEntries(req.headers.entries());

    const excludedHeaders = ['content-length', 'host', 'connection'];
    for (const key in headers) {
      if (excludedHeaders.includes(key.toLowerCase())) {
        delete headers[key];
      }
    }

    headers = {
      'Content-Type': 'application/json',
      ...headers,
    };

    const axiosConfig: AxiosRequestConfig = {
      method: req.method,
      headers: headers
    };

    if (req.method !== "GET" && req.method !== "HEAD") {
      let body: unknown = {};
      try {
        body = await req.json();
      } catch (error) {
        console.error('Failed to parse request body:', error);
        return NextResponse.json({ message: 'Invalid request body' }, { status: 400 });
      }
      axiosConfig.data = body;
    } else {
      const params = new URLSearchParams(url.searchParams);
      axiosConfig.url += `?${params.toString()}`;
    }

    const backendResponse = await authedFetch(`/api/${apiPath}/`, axiosConfig);

    console.debug('Backend Response:', backendResponse);
    return NextResponse.json(backendResponse);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status && error.response.status >= 400 && error.response.status < 500) {
        return NextResponse.json(
          error.response.data,
          { status: error.response.status }
        );
      }

      console.error('API Error:', {
        apiPath,
        method: req.method,
        axiosMessage: error.message,
        axiosResponse: error.response?.data,
      });
      return NextResponse.json({
        message: error.response?.data?.message || error.message,
        error: error.response?.data || error.message,
        path: apiPath,
        method: req.method
      }, { status: error.response?.status || 500 });
    } else {
      console.error('Unexpected Error:', {
        apiPath,
        method: req.method,
        error,
      });
      const errorMessage = error instanceof Error ? error.message : String(error);
      return NextResponse.json({
        message: errorMessage,
        error: error instanceof Error ? error.message : error,
        path: apiPath,
        method: req.method
      }, { status: 500 });
    }
  }
}