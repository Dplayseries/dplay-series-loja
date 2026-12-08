package br.com.centralseries.admin;

public final class PanelNavigationTest {
    private static void check(String url, boolean expected) {
        if (PanelNavigation.allows(url) != expected) throw new AssertionError(url);
    }

    public static void main(String[] args) {
        String home = PanelNavigation.HOME;
        check(home, true);
        check(home.substring(0, home.length() - 1), true);
        for (String store : new String[]{"dplay", "noxplay"}) {
            check(home + "?creditos=" + store, true);
            check(home + "creditos?loja=" + store, true);
        }
        check(home.replace("/painel", ":443/painel"), true);
        check(home.replace("/painel", ":8443/painel"), false);
        check(home.replace("https:", "http:"), false);
        check(home.replace("https://", "https://visitante@"), false);
        check("https://example.org/painel/creditos", false);
        check(home + "creditos/extra", false);
        check(home.replace("/painel/", "/painel%2Fcreditos"), false);
        check(null, false);
    }
}
