<template>
  <div
    class="card-elevated p-8 w-full border-2 border-gray-200 rounded-lg max-w-md animate-scale-in"
  >
    <!-- Header -->
    <div class="flex items-center gap-3 mb-8">
      <div class="gradient-bg p-3 rounded-xl">
        <Shield class="h-6 w-6 text-foreground" />
      </div>
      <div>
        <h1 class="text-2xl font-bold text-foreground">SmileID</h1>
        <p class="text-sm text-muted-foreground">Identity Verification</p>
        <p class="text-sm text-muted-foreground">Web SDK Demo</p>
      </div>
    </div>

    <!-- Product Selection -->
    <div class="space-y-3 mb-8">
      <label class="text-sm font-medium text-foreground">
        Select Verification Type
      </label>

      <!-- Native Dropdown -->
      <select
        v-model="selectedProduct"
        class="w-full h-14 px-4 rounded-lg bg-secondary/50 border border-border/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
      >
        <option
          v-for="product in products"
          :key="product.value"
          :value="product.value"
        >
          {{ product.label }} — {{ product.description }}
        </option>
      </select>

      <!-- Selected Product Preview -->
      <div
        v-if="selectedProductData"
        class="flex items-center gap-3 mt-3 p-3 rounded-lg bg-secondary/40"
      >
        <div class="text-primary">
          <component :is="selectedProductData.icon" class="h-5 w-5" />
        </div>
        <div>
          <div class="font-medium text-foreground">
            {{ selectedProductData.label }}
          </div>
          <div class="text-xs text-muted-foreground">
            {{ selectedProductData.description }}
          </div>
        </div>
      </div>

      <!-- Enrolled User ID Input -->
      <div v-if="selectedProduct === 'authentication'" class="mt-4 space-y-2">
        <label class="text-sm font-medium text-foreground">
          Enrolled User ID
        </label>
        <Input
          v-model="enrolledUserId"
          placeholder="user-..."
          class="h-12 bg-secondary/50 border-border/50"
        />
        <p class="text-xs text-muted-foreground">
          Authentication requires a previously enrolled user_id.
        </p>
      </div>
    </div>

    <!-- Start Button -->
    <Button
      :disabled="loading"
      @click="startVerification"
      class="w-full h-14 text-base font-semibold gradient-bg hover:opacity-90 transition-all duration-200 shadow-glow disabled:opacity-50 disabled:shadow-none"
    >
      <span v-if="loading" class="flex items-center gap-2">
        <Loader2 class="h-5 w-5 animate-spin" />
        Initializing...
      </span>
      <span v-else class="flex items-center gap-2">
        <Shield class="h-5 w-5" />
        Start Verification
      </span>
    </Button>

    <!-- Footer -->
    <p class="text-xs text-center text-muted-foreground mt-6">
      Your data is encrypted and securely processed
    </p>
  </div>
</template>



<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";

// Icons
import {
  Shield,
  Loader2,
  CheckCircle2,
  Fingerprint,
  UserCheck,
  FileCheck,
  ScanFace,
} from "lucide-vue-next";

// UI components
import Button from "../components/ui/button.vue";
import Input from "../components/ui/input.vue";

// Toast
import { useToast } from "../components/hooks/use-toast";

const API_BASE_URL = "http://127.0.0.1:8000";

type ProductValue =
  | "smartselfie"
  | "biometric_kyc"
  | "basic_kyc"
  | "enhanced_kyc"
  | "doc_verification"
  | "authentication";

type Product = {
  value: ProductValue;
  label: string;
  description: string;
  icon: any;
};

const products: Product[] = [
  {
    value: "smartselfie",
    label: "Smart Selfie",
    description: "Quick face verification",
    icon: ScanFace,
  },
  {
    value: "biometric_kyc",
    label: "Biometric KYC",
    description: "ID + face matching",
    icon: Fingerprint,
  },
  {
    value: "basic_kyc",
    label: "Basic KYC",
    description: "ID number validation",
    icon: UserCheck,
  },
  {
    value: "enhanced_kyc",
    label: "Enhanced KYC",
    description: "Comprehensive verification",
    icon: Shield,
  },
  {
    value: "doc_verification",
    label: "Document Verification",
    description: "ID document check",
    icon: FileCheck,
  },
  {
    value: "authentication",
    label: "Authentication",
    description: "Verify returning users",
    icon: CheckCircle2,
  },
];

type TokenResponse = {
  token?: string;
  product?: string;
  callback_url?: string;
  environment?: string;
  partner_id?: string;
  user_id?: string;
  [k: string]: unknown;
};

async function getWebToken(product: string, userId?: string): Promise<TokenResponse> {
  const url = new URL(`${API_BASE_URL}/api/v1/token`);
  url.searchParams.set("product", product);

  if (product === "authentication" && userId) {
    url.searchParams.set("user_id", userId);
  }

  const res = await fetch(url.toString());
  const raw = await res.text();

  if (!res.ok) throw new Error(raw);
  return JSON.parse(raw);
}

declare global {
  interface Window {
    SmileIdentity?: (config: any) => void;
  }
}

const selectedProduct = ref<ProductValue>("biometric_kyc");
const enrolledUserId = ref("");
const loading = ref(false);

const { toast } = useToast();

const selectedProductData = computed(() =>
  products.find((p) => p.value === selectedProduct.value)
);

onMounted(() => {
  const storedUserId = localStorage.getItem("smile_user_id");
  if (storedUserId) enrolledUserId.value = storedUserId;
});

watch(enrolledUserId, (val) => {
  if (val) localStorage.setItem("smile_user_id", val);
});

async function startVerification() {
  if (selectedProduct.value === "authentication" && !enrolledUserId.value.trim()) {
    toast({
      title: "User ID Required",
      description:
        "Run an enrollment flow first, then authenticate using the returned user_id.",
      variant: "destructive",
    });
    return;
  }

  loading.value = true;

  try {
    const data = await getWebToken(
      selectedProduct.value,
      selectedProduct.value === "authentication"
        ? enrolledUserId.value
        : undefined
    );

    if (!window.SmileIdentity) {
      throw new Error("SmileIdentity SDK not loaded");
    }

    if (selectedProduct.value !== "authentication" && data.user_id) {
      localStorage.setItem("smile_user_id", data.user_id);
      enrolledUserId.value = data.user_id;
    }

    window.SmileIdentity({
      token: data.token,
      product: data.product,
      callback_url: data.callback_url,
      environment: data.environment,
      partner_details: {
        partner_id: data.partner_id,
        name: "Web SDK Demo",
        logo_url: "https://www.smileidentity.com/logo.png",
        policy_url: "https://www.smileidentity.com/privacy-policy",
        theme_color: "#3B82F6",
      },
      onSuccess: () =>
        toast({
          title: "Verification Complete",
          description: "Your identity has been successfully verified.",
        }),
      onClose: () =>
        toast({
          title: "Verification Cancelled",
          description: "You closed the verification window.",
          variant: "destructive",
        }),
      onError: () =>
        toast({
          title: "Verification Error",
          description: "Something went wrong. Please try again.",
          variant: "destructive",
        }),
    });
  } catch (e) {
    toast({
      title: "Connection Error",
      description: e instanceof Error ? e.message : "Failed to start verification",
      variant: "destructive",
    });
  } finally {
    loading.value = false;
  }
}
</script>
