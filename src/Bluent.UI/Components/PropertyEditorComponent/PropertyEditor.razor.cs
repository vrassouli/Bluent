using System.Collections;
using System.Linq.Expressions;
using System.Reflection;
using Bluent.Core;
using Bluent.UI.Components.PropertyEditorComponent;
using Bluent.UI.Extensions;
using Microsoft.AspNetCore.Components;
namespace Bluent.UI.Components;
public partial class PropertyEditor : IAsyncDisposable
{
    private object? _object;
    private PropertyEditorContext? _context;
    private CommandManager? _subscribedCommandManager;
    [CascadingParameter(Name = "ParentPropertyEditor")] private PropertyEditor? ParentEditor { get; set; }
    [CascadingParameter(Name = "EditorRootObject")] private object? ParentEditorRootObject { get; set; }
    private object? EffectiveEditorRootObject => EditorRootObject ?? ParentEditorRootObject ?? Object;
    [Parameter] public int LabelWidth { get; set; } = 120;
    [Parameter] public object? EditorRootObject { get; set; }
    [Parameter] public object? Object { get; set; }
    [Parameter] public bool Categorize { get; set; } = true;
    [Parameter] public EventCallback PropertyUpdated { get; set; }
    [Parameter] public CommandManager? CommandManager { get; set; }
    protected override void OnParametersSet()
    {
        if (!ReferenceEquals(_object, Object)) { _object = Object; _context = Object is null ? null : new PropertyEditorContext(Object.GetType()); }
        if (ParentEditor is null && !ReferenceEquals(_subscribedCommandManager, CommandManager))
        { UnsubscribeCommandManager(); _subscribedCommandManager = CommandManager; if (_subscribedCommandManager is not null) _subscribedCommandManager.CommandExecuted += OnCommandManagerChanged; }
        base.OnParametersSet();
    }
    internal string GetInputId(PropertyInfo property) => $"{Id}-{property.Name}";
    public override IEnumerable<string> GetClasses() { foreach (var cssClass in base.GetClasses()) yield return cssClass; yield return "bui-property-editor"; }
    public void SetPropertyValue<T>(object obj, T? value, Expression<Func<T>> expression) { var property = expression.GetPropertyInfo(); if (property is not null) SetPropertyValue(obj, value, property); }
    public void SetPropertyValue(object obj, object? value, params PropertyInfo[] properties) => Do(new SetPropertyCommand(obj, value, properties));
    public SetPropertyCommand? CreateSetPropertyValueCommand<T>(object obj, T? value, Expression<Func<T>> expression) { var property = expression.GetPropertyInfo(); return property is null ? null : CreateSetPropertyValueCommand(obj, value, property); }
    public SetPropertyCommand CreateSetPropertyValueCommand(object obj, object? value, params PropertyInfo[] properties) => new(obj, value, properties);
    public void AddToCollection(object collection, object item) => Do(new AddToCollectionCommand(collection, item));
    public AddToCollectionCommand GetAddToCollectionCommand<T>(ICollection<T> collection, T item) => new(collection, item!);
    public void RemoveFromCollection(object collection, object? item) => Do(new RemoveFromCollectionCommand(collection, item));
    public RemoveFromCollectionCommand GetRemoveFromCollectionCommand<T>(ICollection<T> collection, T item) => new(collection, item!);
    public void ReorderCollection(IEnumerable value, object? item, int index) => Do(new ReorderCollectionCommand(value, item, index));
    public void Do(ICommand command) { ArgumentNullException.ThrowIfNull(command); if (CommandManager is not null) CommandManager.Do(command); else command.Do(); }
    public ValueTask DisposeAsync() { UnsubscribeCommandManager(); return ValueTask.CompletedTask; }
    private void OnCommandManagerChanged(object? sender, EventArgs args) => _ = InvokeAsync(StateHasChanged);
    private void UnsubscribeCommandManager() { if (_subscribedCommandManager is null) return; _subscribedCommandManager.CommandExecuted -= OnCommandManagerChanged; _subscribedCommandManager = null; }
}
