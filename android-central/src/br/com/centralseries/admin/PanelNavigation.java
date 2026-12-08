package br.com.centralseries.admin;

import java.net.URI;
import java.net.URISyntaxException;

final class PanelNavigation {
    private static final String HOST = "177-153-53-229.sslip.io";
    static final String HOME = "https://" + HOST + "/painel/";

    static boolean allows(String url) {
        if (url == null) return false;
        try {
            URI uri = new URI(url);
            String path = uri.getRawPath();
            return "https".equalsIgnoreCase(uri.getScheme())
                && HOST.equalsIgnoreCase(uri.getHost())
                && uri.getRawUserInfo() == null
                && (uri.getPort() == -1 || uri.getPort() == 443)
                && ("/painel".equals(path) || "/painel/".equals(path)
                    || "/painel/creditos".equals(path));
        } catch (URISyntaxException invalidUrl) {
            return false;
        }
    }
}
