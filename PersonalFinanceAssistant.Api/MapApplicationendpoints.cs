using PersonalFinanceAssistant.Api.endpoints;

namespace PersonalFinanceAssistant.Api
{
    public static class endpointExtensions
    {
        public static void MapApplicationendpoints(this IEndpointRouteBuilder app)
        {
            app.MapAuthendpoints();
            app.MapAccountsendpoints();
            app.MapTransactionsendpoints();
            app.MapBudgetsendpoints();
            app.MapTransactionCategoriesendpoints();
            app.MapAIendpoints();
            app.MapAnalyticsendpoints();
        }
    }

}
